@echo off
echo.
echo ================================================================
echo  🔥 QUICK START - Security System
echo  Starting Frontend + Backend + Fire Detection
echo ================================================================
echo.

REM Start Backend Server
echo 🔧 Starting Backend Server...
start "Backend" cmd /k "cd backend && npm start"

REM Wait 3 seconds
timeout /t 3 /nobreak >nul

REM Start Python Fire Detection Server
echo 🐍 Starting Fire Detection Server...
start "Fire Detection" cmd /k "cd Real-Time-Smoke-Fire-Detection-YOLO11 && python streaming_server.py"

REM Wait 5 seconds
timeout /t 5 /nobreak >nul

REM Start Frontend
echo ⚛️  Starting Frontend...
start "Frontend" cmd /k "npm start"

echo.
echo ================================================================
echo  🎉 ALL SERVICES STARTED!
echo ================================================================
echo.
echo 🌐 Access your applications at:
echo   • Frontend: http://localhost:3000
echo   • Backend API: http://localhost:5000  
echo   • Fire Detection: http://localhost:5001
echo.
echo Press any key to close this window...
pause >nul
