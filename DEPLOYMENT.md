# 🚀 ClickFixPro Deployment Guide

## Overview
This guide will help you deploy ClickFixPro to **clickfixpro.online** using:
- **Frontend**: Vercel (Free tier)
- **Backend**: Railway (Free tier) 
- **Database**: MongoDB Atlas (Free tier)
- **Domain**: clickfixpro.online (already purchased ✅)

---

## 📋 Prerequisites

✅ Domain purchased: **clickfixpro.online**
✅ GitHub account
✅ Node.js installed locally

**Create accounts for:**
- [Vercel](https://vercel.com) (Frontend hosting)
- [Railway](https://railway.app) (Backend hosting)  
- [MongoDB Atlas](https://mongodb.com/atlas) (Database)

---

## 🗄️ Step 1: Set Up Database (MongoDB Atlas)

1. **Create MongoDB Atlas Account**
   - Go to [mongodb.com/atlas](https://mongodb.com/atlas)
   - Sign up for free account
   - Create new project: "ClickFixPro"

2. **Create Database Cluster**
   - Choose "Free" tier (M0)
   - Select region closest to your users
   - Name cluster: "clickfixpro-cluster"

3. **Set Up Database Access**
   - Go to "Database Access" → "Add New Database User"
   - Username: `clickfixpro-admin` 
   - Password: Generate secure password (save this!)
   - Built-in Role: "Atlas Admin"

4. **Configure Network Access**
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - (In production, restrict to your server IPs)

5. **Get Connection String**
   - Go to "Database" → "Connect" → "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your actual password
   - Replace `<dbname>` with `clickfixpro`
   - Save this URI for backend deployment

---

## 🖥️ Step 2: Deploy Backend (Railway)

1. **Prepare Repository**
   ```bash
   # Initialize git if not done
   git init
   git add .
   git commit -m "Initial commit"
   
   # Push to GitHub
   # Create new repository on GitHub: clickfixpro-backend
   git remote add origin https://github.com/yourusername/clickfixpro-backend.git
   git push -u origin main
   ```

2. **Deploy to Railway**
   - Go to [railway.app](https://railway.app)
   - Sign in with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your backend repository
   - Railway will auto-detect Node.js

3. **Configure Environment Variables**
   In Railway dashboard, go to Variables tab and add:
   ```
   MONGODB_URI=mongodb+srv://clickfixpro-admin:YOUR_PASSWORD@clickfixpro-cluster.mongodb.net/clickfixpro
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=production
   PORT=5000
   FRONTEND_URL=https://clickfixpro.online
   DOMAIN=clickfixpro.online
   ```

4. **Get Backend URL**
   - Railway will provide a URL like: `https://yourapp-production.up.railway.app`
   - Save this - you'll need it for frontend

5. **Test Backend**
   - Visit `https://yourapp-production.up.railway.app/api/health`
   - Should see: `{"status":"OK","service":"ClickFixPro API"}`

---

## 🌐 Step 3: Deploy Frontend (Vercel)

1. **Update Frontend Config**
   Update `frontend/src/services/authService.ts`:
   ```typescript
   const API_BASE_URL = process.env.NODE_ENV === 'production' 
     ? 'https://YOUR_RAILWAY_URL/api'  // Replace with your Railway URL
     : 'http://localhost:5000/api';
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Sign in with GitHub
   - Click "New Project" → Import Git Repository
   - Select your frontend repository
   - Set Root Directory: `frontend`
   - Deploy

3. **Configure Custom Domain**
   - In Vercel dashboard → Settings → Domains
   - Add custom domain: `clickfixpro.online`
   - Add www version: `www.clickfixpro.online`
   - Vercel will provide DNS configuration

---

## 🌍 Step 4: Configure DNS

In your domain registrar (where you bought clickfixpro.online):

1. **Add A Records**
   ```
   Type: A
   Name: @ (or leave blank)
   Value: 76.76.19.61 (Vercel IP)
   
   Type: A  
   Name: www
   Value: 76.76.19.61
   ```

2. **Add CNAME for API** (optional subdomain)
   ```
   Type: CNAME
   Name: api
   Value: YOUR_RAILWAY_URL (without https://)
   ```

3. **SSL Certificate**
   - Both Vercel and Railway provide free SSL
   - Will be active within 24 hours

---

## 🔧 Step 5: Seed Database

1. **Update Seed Script**
   Create `backend/seed-production.js`:
   ```javascript
   require('dotenv').config();
   const mongoose = require('mongoose');
   
   // Your existing seed code but with production MongoDB URI
   mongoose.connect(process.env.MONGODB_URI);
   
   // Run your seeding logic
   ```

2. **Run Seed Command**
   ```bash
   cd backend
   node seed-production.js
   ```

---

## ✅ Step 6: Test Complete Deployment

1. **Test Frontend**: Visit `https://clickfixpro.online`
2. **Test API**: Visit `https://clickfixpro.online` and try login/register
3. **Test Database**: Register new user, should work end-to-end

---

## 🔧 Troubleshooting

### Common Issues:

**CORS Errors**
- Ensure backend CORS includes your domain
- Check `corsOptions` in `server.js`

**Database Connection**
- Verify MongoDB connection string
- Check network access settings in Atlas

**Domain Not Loading**
- DNS can take 24-48 hours to propagate
- Use DNS checker tools

**Build Failures**
- Check build logs in Railway/Vercel
- Ensure all dependencies in package.json

---

## 📊 Monitoring & Maintenance

### Railway (Backend)
- Monitor usage in Railway dashboard
- Check logs for errors
- Free tier: 512MB RAM, $5 credit/month

### Vercel (Frontend)  
- Monitor deployments
- Check function usage
- Free tier: 100GB bandwidth/month

### MongoDB Atlas
- Monitor connections and storage
- Free tier: 512MB storage

---

## 🎉 Success!

Your ClickFixPro app should now be live at:
- **Main Site**: https://clickfixpro.online
- **API Health**: https://your-railway-url/api/health
- **Admin**: https://clickfixpro.online/admin

---

## 📧 Support

If you encounter issues:
1. Check deployment logs
2. Verify environment variables
3. Test API endpoints individually
4. Check network/DNS propagation

**Your ClickFixPro troubleshooting app is now live! 🎊**
