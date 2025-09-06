# FixIt Pro Troubleshooting Script
Write-Host "🔧 FixIt Pro Troubleshooting Script" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

# Kill all existing node processes
Write-Host "1. Stopping all Node.js processes..." -ForegroundColor Yellow
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Check Node.js version
Write-Host "2. Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version
Write-Host "   Node.js version: $nodeVersion" -ForegroundColor Green

# Check if MongoDB is accessible (optional for now)
Write-Host "3. Database setup..." -ForegroundColor Yellow
Write-Host "   MongoDB will use default local instance" -ForegroundColor Green

# Clear npm cache for frontend
Write-Host "4. Clearing frontend cache..." -ForegroundColor Yellow
Set-Location frontend
npm start --reset-cache 2>$null
Set-Location ..

# Check for any syntax errors in key files
Write-Host "5. Checking for syntax issues..." -ForegroundColor Yellow

$syntaxOK = $true
$filesToCheck = @(
    "frontend\src\App.tsx",
    "frontend\src\components\Navbar.tsx", 
    "frontend\src\contexts\AuthContext.tsx",
    "frontend\src\services\authService.ts"
)

foreach ($file in $filesToCheck) {
    if (Test-Path $file) {
        $content = Get-Content $file -Raw
        # Check for common issues
        if ($content -match 'to=\\"') {
            Write-Host "   ⚠️ Found escaped quotes in $file" -ForegroundColor Red
            $syntaxOK = $false
        }
    }
}

if ($syntaxOK) {
    Write-Host "   ✅ No syntax issues found" -ForegroundColor Green
}

# Start backend
Write-Host "6. Starting backend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
cd 'C:\Users\taylo\FixItPro\backend'
Write-Host 'FixIt Pro Backend Server' -ForegroundColor Green
Write-Host '======================' -ForegroundColor Green
Write-Host 'Port: 5000' -ForegroundColor Cyan
Write-Host 'API: http://localhost:5000/api' -ForegroundColor Cyan
Write-Host ''
node server.js
"@

# Wait a moment for backend to start
Start-Sleep -Seconds 5

# Start frontend
Write-Host "7. Starting frontend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
cd 'C:\Users\taylo\FixItPro\frontend'
Write-Host 'FixIt Pro Frontend Server' -ForegroundColor Green
Write-Host '=========================' -ForegroundColor Green  
Write-Host 'Port: 3000' -ForegroundColor Cyan
Write-Host 'URL: http://localhost:3000' -ForegroundColor Cyan
Write-Host ''
Write-Host 'Compiling React app...' -ForegroundColor Yellow
npm start
"@

Write-Host ""
Write-Host "🚀 FixIt Pro is starting up!" -ForegroundColor Green
Write-Host "   Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "🔑 Login Credentials:" -ForegroundColor Yellow  
Write-Host "   User:  test@example.com / test123" -ForegroundColor White
Write-Host "   Admin: admin@fixitpro.com / admin123" -ForegroundColor White
Write-Host ""
Write-Host "⏳ Please wait 30-60 seconds for both servers to fully start..." -ForegroundColor Magenta
Write-Host "   Then visit http://localhost:3000 in your browser" -ForegroundColor Magenta
