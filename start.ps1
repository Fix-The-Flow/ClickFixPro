# FixIt Pro Startup Script
Write-Host "🛠️  Starting FixIt Pro Application..." -ForegroundColor Green

# Check if MongoDB is running
Write-Host "📊 Checking MongoDB..." -ForegroundColor Yellow
try {
    $mongoCheck = & mongod --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ MongoDB is available" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  MongoDB not found. Please install MongoDB or use cloud URI" -ForegroundColor Red
    Write-Host "   Download: https://www.mongodb.com/try/download/community" -ForegroundColor Cyan
}

# Check Node.js version
Write-Host "🟢 Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = & node --version 2>$null
if ($nodeVersion) {
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js not found. Please install Node.js 14+" -ForegroundColor Red
    exit 1
}

# Install dependencies if needed
if (!(Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm run install-all
}

# Check if backend dependencies are installed
if (!(Test-Path "backend/node_modules")) {
    Write-Host "📦 Installing backend dependencies..." -ForegroundColor Yellow
    Set-Location backend
    npm install
    Set-Location ..
}

# Check if frontend dependencies are installed
if (!(Test-Path "frontend/node_modules")) {
    Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
    Set-Location frontend
    npm install
    Set-Location ..
}

# Seed database
Write-Host "🌱 Seeding database with sample data..." -ForegroundColor Yellow
Set-Location backend
node seed.js
Set-Location ..

Write-Host ""
Write-Host "🚀 Starting FixIt Pro Development Servers..." -ForegroundColor Green
Write-Host "   Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "👤 Default Accounts:" -ForegroundColor White
Write-Host "   Admin:    admin@fixitpro.com / admin123" -ForegroundColor Yellow
Write-Host "   User:     test@example.com / test123" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Red
Write-Host ""

# Start development servers
npm run dev
