# ClickFixPro - Your Instant Troubleshooting Companion 🛠️

**Live at:** [https://clickfixpro.online](https://clickfixpro.online)

ClickFixPro is your go-to troubleshooting companion offering instant repair guides, expert step-by-step solutions, and premium resources covering automotive, home repair, pet care, electronics, and more. Click, Fix, Pro - it's that simple!

## Features

### 🛠️ Core Features
- **50+ Troubleshooting Flows**: Detailed step-by-step guides for common problems
- **Premium Video AI Support**: AI-powered video troubleshooting calls ($6.99/month)
- **Day Pro Option**: 24-hour premium access for $1.99
- **eBook Store**: Comprehensive repair guides and DIY manuals
- **User Authentication**: Secure login/signup system
- **Admin Panel**: Full content management system

### 📚 Categories Covered
- **Automotive**: Car repairs, engine diagnostics, maintenance
- **Home Repair**: Plumbing, electrical, appliances, HVAC
- **Pet Care**: Health issues, behavior problems, care guides
- **Electronics**: Computers, smartphones, printers, networking
- **Gardening**: Plant care, pest control, maintenance
- **DIY Projects**: Tools, techniques, safety guidelines

### 💰 Pricing Structure
- **Free Tier**: Basic troubleshooting guides and limited eBook access
- **Premium ($6.99/month)**: All content + video AI support
- **Day Pro ($1.99)**: 24-hour premium access
- **eBooks**: Individual purchase $5.99-$14.99

## Quick Start

### Prerequisites
- Node.js 14+ and npm
- MongoDB (local or cloud)
- Git

### Installation

1. **Clone and Setup**
   ```bash
   git clone <repository>
   cd FixItPro
   npm run install-all
   ```

2. **Environment Configuration**
   ```bash
   # Backend environment
   cd backend
   cp .env.example .env
   # Edit .env with your settings
   ```

3. **Database Setup**
   ```bash
   # Start MongoDB locally or use cloud URI
   # Seed database with sample data
   cd backend
   node seed.js
   ```

4. **Start Development**
   ```bash
   # From root directory
   npm run dev
   ```

### Default Accounts
- **Admin**: admin@clickfixpro.online / admin123
- **User**: demo@clickfixpro.online / demo123

## Application Structure

```
ClickFixPro/
├── backend/                 # Node.js/Express API
│   ├── server.js           # Main server file
│   ├── seed.js             # Database seeding
│   └── .env               # Environment variables
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API services
│   │   └── types/         # TypeScript types
├── data/                  # Sample data files
└── docs/                  # Documentation
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/admin/login` - Admin login

### Troubleshooting
- `GET /api/troubleshooting` - List flows (public)
- `GET /api/troubleshooting/:id` - Get specific flow (auth required)
- `GET /api/categories` - Get all categories

### eBooks
- `GET /api/ebooks` - List published ebooks
- `GET /api/ebooks/:id` - Get ebook content (purchase required)
- `POST /api/purchase/ebook/:id` - Purchase ebook

### Subscriptions
- `POST /api/subscribe/premium` - Upgrade to premium
- `POST /api/subscribe/day-pro` - Activate day pro
- `GET /api/user/dashboard` - User dashboard data

### Admin
- `POST /api/admin/troubleshooting/upload` - Upload CSV data
- `POST /api/admin/ebooks` - Create ebook
- `PUT /api/admin/ebooks/:id` - Update ebook

## Frontend Pages

### Public Pages
- **Home** (`/`) - Landing page with features and pricing
- **Login** (`/login`) - User authentication
- **Register** (`/register`) - New user signup
- **Troubleshooting** (`/troubleshooting`) - Browse repair guides
- **eBook Store** (`/ebooks`) - Browse and purchase ebooks

### Authenticated Pages
- **Dashboard** (`/dashboard`) - User account overview
- **Flow Details** (`/troubleshooting/:id`) - Detailed repair steps
- **eBook Reader** (`/ebook/:id`) - Read purchased ebooks
- **Subscription** (`/subscription`) - Manage subscription

### Admin Pages
- **Admin Login** (`/admin`) - Admin authentication
- **Admin Dashboard** (`/admin/dashboard`) - Content management

## Content Management

### Troubleshooting Flows
Upload via CSV with columns:
- title, category, problem, difficulty, estimatedTime
- toolsRequired, tags, isPremium
- step1_title, step1_description, step1_tips, step1_warning
- ... (up to step10)

### eBook Management
- Create/edit ebooks through admin panel
- Support for HTML/Markdown content
- Set pricing and publish status
- Category and tag management

## Development

### Available Scripts

```bash
# Install all dependencies
npm run install-all

# Start development servers
npm run dev

# Start backend only
npm run server

# Start frontend only
npm run client

# Build for production
npm run build

# Seed database
cd backend && node seed.js
```

### Database Schema

#### Users
- Authentication and profile data
- Subscription status and history
- Purchase history

#### TroubleshootingFlows
- Step-by-step repair instructions
- Categorization and tagging
- Premium/free content flags

#### Ebooks
- Full content with metadata
- Pricing and publication status
- Category organization

## Deployment

### Environment Variables
```bash
# Backend (.env)
JWT_SECRET=your_jwt_secret
MONGODB_URI=mongodb://localhost:27017/clickfixpro
PORT=5000
STRIPE_SECRET_KEY=your_stripe_key
NODE_ENV=development

# Production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clickfixpro
DOMAIN=clickfixpro.online
```

### Production Build
```bash
cd frontend
npm run build

cd ../backend
npm start
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## Support

For support, email support@fixitpro.com or visit our help center.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**FixIt Pro** - Your ultimate troubleshooting companion! 🛠️
