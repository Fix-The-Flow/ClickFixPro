const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import the schemas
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

const ebookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  author: { type: String, default: 'FixIt Pro Team' },
  category: String,
  price: { type: Number, required: true },
  content: { type: String, required: true },
  coverImage: String,
  tags: [String],
  isPublished: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const TroubleshootingFlow = mongoose.model('TroubleshootingFlow', troubleshootingSchema);
const Ebook = mongoose.model('Ebook', ebookSchema);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fixitpro', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await TroubleshootingFlow.deleteMany({});
    await Ebook.deleteMany({});

    console.log('Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = new User({
      username: 'admin',
      email: 'admin@fixitpro.com',
      password: adminPassword,
      isAdmin: true
    });
    await admin.save();

    // Create test user
    const testPassword = await bcrypt.hash('test123', 12);
    const testUser = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: testPassword
    });
    await testUser.save();

    console.log('Created users');

    // Load troubleshooting flows from JSON file
    const fs = require('fs');
    const path = require('path');
    const troubleshootingData = JSON.parse(
      fs.readFileSync(path.join(__dirname, '../data/troubleshooting_flows.json'), 'utf8')
    );

    // Add more flows to reach 50+
    const additionalFlows = [
      {
        title: "Toilet Won't Flush",
        category: "Home Repair",
        problem: "Toilet handle doesn't activate flush or water doesn't refill tank",
        difficulty: "Easy",
        estimatedTime: "20-30 minutes",
        toolsRequired: ["Plunger", "Rubber gloves", "Adjustable wrench"],
        tags: ["bathroom", "plumbing", "toilet", "flush"],
        isPremium: false,
        steps: [
          {
            stepNumber: 1,
            title: "Check Water Level",
            description: "Remove toilet tank lid and check if water level is below the flapper valve.",
            tips: ["Tank should be about 1 inch from rim", "Look for obvious leaks"],
            warningNote: "Tank lid is heavy and breakable - handle carefully"
          },
          {
            stepNumber: 2,
            title: "Adjust Chain Length",
            description: "If chain is too long or short, adjust so flapper can close completely but lift easily.",
            tips: ["Chain should have slight slack", "Remove extra links if too long"],
            warningNote: "Don't make chain too tight or flapper won't seal"
          },
          {
            stepNumber: 3,
            title: "Check Fill Valve",
            description: "If water doesn't refill, the fill valve may be stuck. Gently lift float arm.",
            tips: ["Clean mineral buildup around valve", "Replace if very old"],
            warningNote: "Turn off water supply before major repairs"
          },
          {
            stepNumber: 4,
            title: "Test Flush Mechanism",
            description: "Replace toilet tank lid and test flush multiple times to ensure proper operation.",
            tips: ["Listen for proper filling sound", "Check for continuous running"],
            warningNote: "Don't use toilet if it's not working properly"
          }
        ]
      },
      {
        title: "Printer Not Printing",
        category: "Electronics",
        problem: "Printer appears to work but no ink comes out or prints are faded/streaky",
        difficulty: "Easy",
        estimatedTime: "15-30 minutes",
        toolsRequired: ["New ink cartridges", "Cleaning cloth", "Printer software"],
        tags: ["printer", "ink", "office", "paper"],
        isPremium: false,
        steps: [
          {
            stepNumber: 1,
            title: "Check Ink Levels",
            description: "Verify ink cartridge levels through printer software or LCD display.",
            tips: ["Replace empty cartridges", "Check for error messages", "Ensure cartridges are properly seated"],
            warningNote: "Don't touch copper contacts on cartridges"
          },
          {
            stepNumber: 2,
            title: "Run Printer Cleaning",
            description: "Use built-in head cleaning function in printer settings or software.",
            tips: ["Run cleaning cycle 2-3 times if needed", "Print test page after cleaning"],
            warningNote: "Cleaning uses ink - don't overuse this feature"
          },
          {
            stepNumber: 3,
            title: "Check Paper and Settings",
            description: "Ensure correct paper type is loaded and printer settings match paper type.",
            tips: ["Use fresh paper", "Check for paper jams", "Verify print quality settings"],
            warningNote: "Wrong paper settings can cause poor print quality"
          },
          {
            stepNumber: 4,
            title: "Restart and Update",
            description: "Restart both printer and computer. Update printer drivers if needed.",
            tips: ["Check manufacturer website for drivers", "Try different USB port", "Test with simple document"],
            warningNote: "Always download drivers from official sources"
          }
        ]
      }
    ];

    // Combine and save all troubleshooting flows
    const allFlows = [...troubleshootingData, ...additionalFlows];
    await TroubleshootingFlow.insertMany(allFlows);

    console.log(`Created ${allFlows.length} troubleshooting flows`);

    // Create ebooks
    const ebooks = [
      {
        title: "Complete Home Repair Guide",
        description: "Comprehensive guide covering all major home repair projects from basic plumbing to electrical work. Perfect for DIY enthusiasts.",
        category: "Home Repair",
        price: 12.99,
        content: `
# Complete Home Repair Guide

## Table of Contents
1. Plumbing Basics
2. Electrical Safety
3. HVAC Maintenance
4. Flooring Repairs
5. Roofing Issues
6. Interior Painting
7. Exterior Maintenance

## Chapter 1: Plumbing Basics

### Understanding Your Home's Plumbing System
Your home's plumbing system consists of two main parts: the water supply system and the drainage system...

### Common Plumbing Tools
- Pipe wrench
- Plunger
- Snake/auger
- Pipe cutter
- Teflon tape

### Fixing Leaky Faucets
A dripping faucet is not just annoying—it can waste gallons of water and increase your utility bill...

[Content continues with detailed instructions, diagrams, and safety tips for hundreds of home repair scenarios]

### Emergency Procedures
When to call a professional:
- Gas leaks
- Major electrical issues
- Structural damage
- Sewage backups

## Chapter 2: Electrical Safety

### Basic Electrical Principles
Electricity flows from the source through conductors and back to complete a circuit...

### Safety First
- Always turn off power at the breaker
- Use proper tools with insulated handles
- Test circuits before working
- Never work on wet surfaces

[Comprehensive content covering electrical repairs, safety procedures, and when to call professionals]

## Conclusion
Home repairs can save thousands of dollars when done safely and correctly. Always prioritize safety and don't hesitate to call professionals for complex or dangerous work.
        `,
        tags: ["home repair", "DIY", "plumbing", "electrical", "maintenance"],
        isPublished: true
      },
      {
        title: "Automotive Troubleshooting Handbook",
        description: "Essential guide for diagnosing and fixing common car problems. From engine issues to electrical faults.",
        category: "Automotive",
        price: 9.99,
        content: `
# Automotive Troubleshooting Handbook

## Introduction
Understanding your vehicle's systems can save you hundreds in diagnostic fees and help you make informed decisions about repairs.

## Chapter 1: Engine Problems

### Engine Won't Start
Before calling a tow truck, check these common causes:

1. **Battery Issues**
   - Corroded terminals
   - Dead battery (over 3-5 years old)
   - Loose connections

2. **Fuel System Problems**
   - Empty fuel tank (gauge may be faulty)
   - Clogged fuel filter
   - Failed fuel pump

3. **Ignition System**
   - Worn spark plugs
   - Faulty ignition coils
   - Bad starter motor

### Engine Overheating
Overheating can cause severe engine damage. Here's what to check:

#### Immediate Actions:
1. Pull over safely and turn off engine
2. Do NOT remove radiator cap while hot
3. Check coolant levels when cool
4. Look for visible leaks

#### Common Causes:
- Low coolant level
- Thermostat failure
- Water pump issues
- Blocked radiator
- Faulty cooling fan

## Chapter 2: Electrical System

### Dead Battery Diagnosis
Most electrical problems start with the battery...

### Alternator Testing
The alternator charges your battery while driving...

### Starter Problems
If you hear clicking but engine won't turn over...

## Chapter 3: Transmission Issues

### Automatic Transmission Problems
- Slipping gears
- Delayed engagement
- Rough shifting
- Fluid leaks

### Manual Transmission
- Clutch problems
- Gear grinding
- Hard shifting

## Chapter 4: Braking System

### Warning Signs
- Squealing or grinding noises
- Soft or spongy brake pedal
- Pulling to one side
- Vibration during braking

### Brake Pad Replacement
Step-by-step guide with safety precautions...

## Chapter 5: Preventive Maintenance

### Regular Maintenance Schedule
Following your vehicle's maintenance schedule prevents most major problems:

#### Every 3,000-5,000 miles:
- Oil and filter change
- Tire rotation
- Visual inspection

#### Every 15,000-30,000 miles:
- Air filter replacement
- Cabin filter replacement
- Brake inspection

#### Annual maintenance:
- Battery test
- Cooling system flush
- Brake fluid replacement

## Safety Reminders
- Always use proper jack stands
- Never work under a car supported only by a jack
- Wear safety glasses and gloves
- Work in well-ventilated areas
- Keep fire extinguisher nearby when working with fuel

## When to Call a Professional
Some repairs require special tools and expertise:
- Engine timing belt replacement
- Transmission rebuilds
- Air conditioning repairs
- Advanced electrical diagnosis

## Conclusion
Regular maintenance and early problem detection can extend your vehicle's life and prevent costly repairs. Always prioritize safety over saving money.
        `,
        tags: ["automotive", "car repair", "engine", "maintenance", "troubleshooting"],
        isPublished: true
      }
    ];

    await Ebook.insertMany(ebooks);
    console.log('Created ebooks');

    console.log('Database seeded successfully!');
    console.log('Admin login: admin@fixitpro.com / admin123');
    console.log('Test user login: test@example.com / test123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
