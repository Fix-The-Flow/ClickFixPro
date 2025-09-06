Write-Host "Setting up Git repository for ClickFixPro..." -ForegroundColor Green

# Initialize git if not already done
if (Test-Path ".git") {
    Write-Host "Git repository already exists" -ForegroundColor Green
} else {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "Git initialized" -ForegroundColor Green
}

# Create .gitignore
@"
node_modules/
.env
.env.local
.env.production
/frontend/build
/backend/dist
logs
*.log
uploads/
.DS_Store
.vercel
"@ | Out-File -FilePath ".gitignore" -Encoding UTF8

Write-Host "Created .gitignore" -ForegroundColor Green

# Add all files
git add .

# Commit
git commit -m "Initial commit for ClickFixPro"

Write-Host "Git setup complete!" -ForegroundColor Green
Write-Host "Your ClickFixPro app is ready for deployment!" -ForegroundColor Yellow
