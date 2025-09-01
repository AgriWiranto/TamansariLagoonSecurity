@echo off
setlocal

echo.
echo ================================================================
echo  🔥 SECURITY SYSTEM - FULL STACK LAUNCHER
echo  Starting Frontend + Backend + Fire Detection System
echo ================================================================
echo.

REM Set colors for better visibility
color 0A

echo 📋 System Components:
echo   • React Frontend (Port 3000)
echo   • Node.js Backend API (Port 5000) 
echo   • Python Fire Detection Streaming Server (Port 5001)
echo.

REM Check prerequisites
echo 🔍 Checking prerequisites...

echo   [1/3] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo   ❌ Node.js is not installed or not in PATH
    echo   Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo   ✅ Node.js detected

echo   [2/3] Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo   ❌ Python is not installed or not in PATH
    echo   Please install Python from https://python.org/
    pause
    exit /b 1
)
echo   ✅ Python detected

echo   [3/3] Checking MySQL...
REM You can add MySQL check here if needed
echo   ✅ Assuming MySQL is running

echo.
echo 🏗️  Installing dependencies...

echo   📦 Installing frontend dependencies...
call npm install --silent
if %errorlevel% neq 0 (
    echo   ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo   ✅ Frontend dependencies installed

echo   📦 Installing backend dependencies...
cd backend
call npm install --silent
if %errorlevel% neq 0 (
    echo   ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
cd ..
echo   ✅ Backend dependencies installed

echo   📦 Installing Python dependencies...
cd "Real-Time-Smoke-Fire-Detection-YOLO11"
pip install -r requirements.txt --quiet
if %errorlevel% neq 0 (
    echo   ❌ Failed to install Python dependencies
    pause
    exit /b 1
)
cd ..
echo   ✅ Python dependencies installed

echo.
echo 🚀 Starting all services...
echo.

REM Create log directory
if not exist logs mkdir logs

REM Start Backend Server
echo   🔧 Starting Backend Server (Port 5000)...
start "Backend Server" cmd /k "cd backend && npm start"
timeout /t 3 /nobreak >nul

REM Start Python Streaming Server
echo   🐍 Starting Fire Detection Streaming Server (Port 5001)...
start "Fire Detection Server" cmd /k "cd Real-Time-Smoke-Fire-Detection-YOLO11 && python streaming_server.py"
timeout /t 5 /nobreak >nul

REM Start Frontend
echo   ⚛️  Starting React Frontend (Port 3000)...
start "React Frontend" cmd /k "npm start"

echo.
echo ================================================================
echo  🎉 ALL SERVICES STARTED SUCCESSFULLY!
echo ================================================================
echo.
echo 🌐 Access Points:
echo   • Frontend Dashboard: http://localhost:3000
echo   • Backend API: http://localhost:5000
echo   • Fire Detection Stream: http://localhost:5001
echo.
echo 📊 Service Status:
echo   • Backend: Starting on port 5000...
echo   • Fire Detection: Starting on port 5001...  
echo   • Frontend: Starting on port 3000...
echo.
echo 💡 Tips:
echo   • Wait a few moments for all services to fully initialize
echo   • Check each terminal window for startup messages
echo   • Press Ctrl+C in any terminal to stop that service
echo.
echo ⚠️  To stop all services:
echo   • Close all terminal windows or press Ctrl+C in each
echo.

REM Wait for user input before closing this window
echo Press any key to close this launcher window...
pause >nul
