@echo off
chcp 65001 >nul
echo ==========================================
echo  AI Algo - GitHub Setup Helper
echo ==========================================
echo.

REM Check if git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Git is not installed!
    echo.
    echo Please download and install Git from:
    echo https://git-scm.com/download/win
    echo.
    echo After installation, run this script again.
    pause
    exit /b 1
)

echo ✅ Git is installed
git --version
echo.

REM Get GitHub username
set /p GITHUB_USERNAME="Enter your GitHub username: "

if "%GITHUB_USERNAME%"=="" (
    echo ❌ Username cannot be empty!
    pause
    exit /b 1
)

echo.
echo Your repository URL will be:
echo https://github.com/%GITHUB_USERNAME%/ai-algo-virtual-department.git
echo.

set /p CONFIRM="Is this correct? (yes/no): "
if /I not "%CONFIRM%"=="yes" (
    echo Please run the script again with the correct username.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo  Step 1: Initializing Git...
echo ==========================================
git init
if errorlevel 1 (
    echo ❌ Failed to initialize Git
    pause
    exit /b 1
)
echo ✅ Git initialized
echo.

echo ==========================================
echo  Step 2: Adding files...
echo ==========================================
git add .
echo ✅ Files added
echo.

echo ==========================================
echo  Step 3: Committing changes...
echo ==========================================
git commit -m "AI Algo Virtual Department - Production Ready"
if errorlevel 1 (
    echo ❌ Failed to commit
    pause
    exit /b 1
)
echo ✅ Changes committed
echo.

echo ==========================================
echo  Step 4: Connecting to GitHub...
echo ==========================================
git remote add origin https://github.com/%GITHUB_USERNAME%/ai-algo-virtual-department.git
if errorlevel 1 (
    echo Remote already exists, trying to update...
    git remote set-url origin https://github.com/%GITHUB_USERNAME%/ai-algo-virtual-department.git
)
echo ✅ Connected to GitHub
echo.

echo ==========================================
echo  Step 5: Pushing to GitHub...
echo ==========================================
echo ⏳ This may take a minute...
echo.
git push -u origin main
if errorlevel 1 (
    echo.
    echo ❌ Push failed!
    echo.
    echo Common issues:
    echo 1. Repository doesn't exist on GitHub yet
    echo 2. Wrong username
    echo 3. Authentication required
    echo.
    echo Please check the error message above.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo  ✅ SUCCESS! Code pushed to GitHub!
echo ==========================================
echo.
echo Your code is now at:
echo https://github.com/%GITHUB_USERNAME%/ai-algo-virtual-department
echo.
echo Next step: Go to https://vercel.com and deploy!
echo.
pause
