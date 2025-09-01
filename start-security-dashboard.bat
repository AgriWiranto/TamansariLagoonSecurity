@echo off
echo ==========================================
echo    SECURITY DEPARTMENT DASHBOARD
echo    Starting Development Environment  
echo ==========================================
echo.

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js is installed

echo.
echo [2/4] Installing dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo ✓ Dependencies installed successfully

echo.
echo [3/4] Starting Security Dashboard...
echo.
echo ==========================================
echo   🔐 SECURITY DEPARTMENT DASHBOARD
echo ==========================================
echo   URL: http://localhost:3000
echo   Login: admin / password123
echo   
echo   Features Available:
echo   • Security Dashboard
echo   • CCTV System  
echo   • Access Control
echo   • Emergency System
echo   • Patrol Management
echo   • Security Team
echo   • Incident Reports
echo ==========================================
echo.
echo [4/4] Opening browser and starting server...

start http://localhost:3000
call npm start

echo.
echo Development server stopped.
pause
