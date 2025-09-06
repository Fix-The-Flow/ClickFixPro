const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(morgan('combined'));

// CORS configuration for clickfixpro.online
const corsOptions = {
  origin: [
    'http://localhost:3000',
    'http://localhost:3001', 
    'https://clickfixpro.online',
    'https://www.clickfixpro.online'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clickfixpro';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  subscription: {
    type: { type: String, enum: ['free', 'premium', 'day_pro'], default: 'free' },
    expiresAt: { type: Date },
    stripeCustomerId: String,
    stripeSubscriptionId: String
  },
  purchases: [{
    type: { type: String, enum: ['ebook', 'premium', 'day_pro'] },
    itemId: String,
    purchaseDate: { type: Date, default: Date.now },
    price: Number
  }],
  createdAt: { type: Date, default: Date.now }
});

// Troubleshooting Flow Schema
const troubleshootingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  problem: { type: String, required: true },
  steps: [{
    stepNumber: Number,
    title: String,
    description: String,
    tips: [String],
    warningNote: String
  }],
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  estimatedTime: String,
  toolsRequired: [String],
  tags: [String],
  isPremium: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Ebook Schema
const ebookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  author: { type: String, default: 'ClickFixPro Team' },
  category: String,
  price: { type: Number, required: true },
  content: { type: String, required: true }, // HTML or Markdown content
  coverImage: String,
  tags: [String],
  isPublished: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const TroubleshootingFlow = mongoose.model('TroubleshootingFlow', troubleshootingSchema);
const Ebook = mongoose.model('Ebook', ebookSchema);

// Middleware for JWT authentication
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Admin middleware
const requireAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Premium middleware
const requirePremium = (req, res, next) => {
  const user = req.user;
  const now = new Date();
  
  if (user.subscription.type === 'premium' && user.subscription.expiresAt > now) {
    return next();
  }
  
  if (user.subscription.type === 'day_pro' && user.subscription.expiresAt > now) {
    return next();
  }
  
  return res.status(403).json({ message: 'Premium subscription required' });
};

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Create uploads directory
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// AUTH ROUTES
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Create user
    const user = new User({
      username,
      email,
      password: hashedPassword
    });
    
    await user.save();
    
    // Generate JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
    
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: user._id, username: user.username, email: user.email, subscription: user.subscription }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Generate JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
    
    res.json({
      message: 'Login successful',
      token,
      user: { 
        id: user._id, 
        username: user.username, 
        email: user.email, 
        subscription: user.subscription,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ADMIN LOGIN
app.post('/api/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email, isAdmin: true });
    if (!user) {
      return res.status(400).json({ message: 'Invalid admin credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid admin credentials' });
    }
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
    
    res.json({
      message: 'Admin login successful',
      token,
      user: { id: user._id, username: user.username, email: user.email, isAdmin: true }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// TROUBLESHOOTING ROUTES
app.get('/api/troubleshooting', async (req, res) => {
  try {
    const { category, search, premium } = req.query;
    let query = {};
    
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { problem: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Non-premium users can only see free content
    if (!premium) {
      query.isPremium = false;
    }
    
    const flows = await TroubleshootingFlow.find(query).select('-steps');
    res.json(flows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/troubleshooting/:id', authenticateToken, async (req, res) => {
  try {
    const flow = await TroubleshootingFlow.findById(req.params.id);
    if (!flow) {
      return res.status(404).json({ message: 'Flow not found' });
    }
    
    // Check premium access
    if (flow.isPremium) {
      const user = req.user;
      const now = new Date();
      
      if (user.subscription.type === 'free' || 
          (user.subscription.expiresAt && user.subscription.expiresAt < now)) {
        return res.status(403).json({ message: 'Premium subscription required' });
      }
    }
    
    res.json(flow);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// EBOOK ROUTES
app.get('/api/ebooks', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { isPublished: true };
    
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const ebooks = await Ebook.find(query).select('-content');
    res.json(ebooks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.get('/api/ebooks/:id', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const ebook = await Ebook.findById(req.params.id);
    
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }
    
    // Check if user has purchased the ebook
    const hasPurchased = user.purchases.some(p => p.type === 'ebook' && p.itemId === req.params.id);
    
    if (!hasPurchased) {
      return res.status(403).json({ message: 'Ebook not purchased' });
    }
    
    res.json(ebook);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ADMIN ROUTES
app.post('/api/admin/troubleshooting/upload', authenticateToken, requireAdmin, upload.single('csvFile'), async (req, res) => {
  try {
    const results = [];
    
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        try {
          for (const row of results) {
            const steps = [];
            
            // Parse steps from CSV columns
            for (let i = 1; i <= 10; i++) {
              if (row[`step${i}_title`] && row[`step${i}_description`]) {
                steps.push({
                  stepNumber: i,
                  title: row[`step${i}_title`],
                  description: row[`step${i}_description`],
                  tips: row[`step${i}_tips`] ? row[`step${i}_tips`].split(',') : [],
                  warningNote: row[`step${i}_warning`] || ''
                });
              }
            }
            
            const flow = new TroubleshootingFlow({
              title: row.title,
              category: row.category,
              problem: row.problem,
              steps: steps,
              difficulty: row.difficulty || 'Medium',
              estimatedTime: row.estimatedTime || '30 minutes',
              toolsRequired: row.toolsRequired ? row.toolsRequired.split(',') : [],
              tags: row.tags ? row.tags.split(',') : [],
              isPremium: row.isPremium === 'true' || false
            });
            
            await flow.save();
          }
          
          fs.unlinkSync(req.file.path); // Delete uploaded file
          res.json({ message: `${results.length} troubleshooting flows uploaded successfully` });
        } catch (error) {
          console.error('CSV processing error:', error);
          res.status(500).json({ message: 'Error processing CSV file' });
        }
      });
  } catch (error) {
    res.status(500).json({ message: 'Upload error' });
  }
});

app.post('/api/admin/ebooks', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const ebook = new Ebook(req.body);
    await ebook.save();
    res.status(201).json(ebook);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.put('/api/admin/ebooks/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const ebook = await Ebook.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(ebook);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// SUBSCRIPTION ROUTES
app.post('/api/subscribe/premium', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const expirationDate = new Date();
    expirationDate.setMonth(expirationDate.getMonth() + 1);
    
    user.subscription = {
      type: 'premium',
      expiresAt: expirationDate
    };
    
    user.purchases.push({
      type: 'premium',
      price: 6.99,
      purchaseDate: new Date()
    });
    
    await user.save();
    
    res.json({ message: 'Premium subscription activated', subscription: user.subscription });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/subscribe/day-pro', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 1);
    
    user.subscription = {
      type: 'day_pro',
      expiresAt: expirationDate
    };
    
    user.purchases.push({
      type: 'day_pro',
      price: 1.99,
      purchaseDate: new Date()
    });
    
    await user.save();
    
    res.json({ message: 'Day Pro activated', subscription: user.subscription });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/purchase/ebook/:id', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const ebook = await Ebook.findById(req.params.id);
    
    if (!ebook) {
      return res.status(404).json({ message: 'Ebook not found' });
    }
    
    // Check if already purchased
    const alreadyPurchased = user.purchases.some(p => p.type === 'ebook' && p.itemId === req.params.id);
    if (alreadyPurchased) {
      return res.status(400).json({ message: 'Ebook already purchased' });
    }
    
    user.purchases.push({
      type: 'ebook',
      itemId: req.params.id,
      price: ebook.price,
      purchaseDate: new Date()
    });
    
    await user.save();
    
    res.json({ message: 'Ebook purchased successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DASHBOARD ROUTE
app.get('/api/user/dashboard', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const now = new Date();
    
    const dashboardData = {
      user: {
        username: user.username,
        email: user.email,
        subscription: user.subscription,
        subscriptionActive: user.subscription.expiresAt > now
      },
      purchases: user.purchases,
      stats: {
        totalPurchases: user.purchases.length,
        totalSpent: user.purchases.reduce((sum, p) => sum + p.price, 0)
      }
    };
    
    res.json(dashboardData);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Categories endpoint
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await TroubleshootingFlow.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Health check endpoint for deployment
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'ClickFixPro API',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 ClickFixPro API server running on port ${PORT}`);
  console.log(`🌐 Domain: clickfixpro.online`);
  console.log('📡 Available endpoints:');
  console.log('- GET /api/health (Health Check)');
  console.log('- POST /api/auth/register');
  console.log('- POST /api/auth/login');
  console.log('- POST /api/admin/login');
  console.log('- GET /api/troubleshooting');
  console.log('- GET /api/ebooks');
  console.log('- GET /api/user/dashboard');
  console.log('- POST /api/subscribe/premium');
  console.log('- POST /api/subscribe/day-pro');
});

module.exports = app;
