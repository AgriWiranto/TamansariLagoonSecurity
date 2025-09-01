@echo off
echo.
echo ========================================================
echo  🚀 React Admin Dashboard with Modern Authentication
echo ========================================================
echo.
echo 📋 Prerequisites:
echo   • MySQL server running
echo   • Database 'admin_dashboard' created
echo   • Schema imported: mysql -u root -p admin_dashboard ^< database/admin_dashboard_schema.sql
echo.

echo 🏗️  Setting up backend...
cd backend
echo   📦 Installing dependencies...
call npm install --silent
if %errorlevel% neq 0 (
    echo   ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo.

echo 👥 Creating test users...
node create-test-user.js
echo.

echo 🚀 Starting backend server...
start "Backend Server" cmd /k "echo Backend Server Running on http://localhost:5000 && npm start"
echo   ✅ Backend server started
echo.

echo 🎨 Setting up frontend...
cd..
echo   📦 Installing dependencies...
call npm install --silent
if %errorlevel% neq 0 (
    echo   ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo.

echo   ⏳ Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo 🎨 Starting frontend...
echo.
echo ========================================================
echo  🎉 Applications Started Successfully!
echo ========================================================
echo.
echo 📱 Frontend: http://localhost:3000
echo 🔧 Backend:  http://localhost:5000
echo 📊 Demo:     http://localhost:3000/auth-demo
echo.
echo 🔐 Test Accounts:
echo    Admin: admin@example.com / admin123
echo    User:  user@example.com / user123
echo.
echo 📚 Documentation: AUTH_SETUP.md
echo.
echo ========================================================
echo  Press Ctrl+C to stop servers
echo ========================================================
echo.

call npm start
