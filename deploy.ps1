# ClickFixPro Deployment Script
Write-Host "🚀 Deploying ClickFixPro to clickfixpro.online" -ForegroundColor Green

# Check if required tools are installed
Write-Host "📋 Checking dependencies..." -ForegroundColor Yellow

# Check Node.js
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check npm
try {
    $npmVersion = npm --version
    Write-Host "✅ npm: v$npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm not found." -ForegroundColor Red
    exit 1
}

# Check if git is initialized
if (Test-Path ".git") {
    Write-Host "✅ Git repository found" -ForegroundColor Green
} else {
    Write-Host "📝 Initializing Git repository..." -ForegroundColor Yellow
    git init
    git add .
    git commit -m "Initial commit for ClickFixPro"
}

Write-Host "📦 Building frontend..." -ForegroundColor Yellow
cd frontend
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Frontend build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Frontend build complete!" -ForegroundColor Green
cd ..

Write-Host "🎉 Ready for deployment!" -ForegroundColor Green
Write-Host "" -ForegroundColor White
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Deploy backend to Railway/Render" -ForegroundColor White  
Write-Host "2. Deploy frontend to Vercel" -ForegroundColor White
Write-Host "3. Set up MongoDB Atlas" -ForegroundColor White
Write-Host "4. Configure DNS for clickfixpro.online" -ForegroundColor White
Write-Host "" -ForegroundColor White
Write-Host "🌐 Your app will be live at: https://clickfixpro.online" -ForegroundColor Green
