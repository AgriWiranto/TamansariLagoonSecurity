# 🚀 Installation Guide

Panduan lengkap instalasi Real-Time Emergency Detection & Security Management System.

## 📋 Table of Contents

- [System Requirements](#system-requirements)
- [Pre-Installation Setup](#pre-installation-setup)
- [Installation Steps](#installation-steps)
- [Database Setup](#database-setup)
- [Environment Configuration](#environment-configuration)
- [YOLO Model Setup](#yolo-model-setup)
- [Telegram Bot Configuration](#telegram-bot-configuration)
- [First Run](#first-run)
- [Troubleshooting](#troubleshooting)
- [Production Deployment](#production-deployment)

## 🖥️ System Requirements

### Hardware Requirements

**Minimum:**
- CPU: Intel i5 4th gen / AMD Ryzen 5 atau setara
- RAM: 8 GB
- Storage: 20 GB free space
- GPU: Opsional (untuk accelerated YOLO processing)

**Recommended:**
- CPU: Intel i7 8th gen / AMD Ryzen 7 atau lebih tinggi
- RAM: 16 GB atau lebih
- Storage: 50 GB SSD free space
- GPU: NVIDIA GTX 1060 / RTX 3060 atau setara (dengan CUDA support)

### Software Requirements

**Operating System:**
- Windows 10/11 (64-bit)
- macOS 10.15+ (Catalina atau lebih baru)
- Ubuntu 18.04+ / Debian 10+
- CentOS 7+ / RHEL 7+

**Required Software:**
- Node.js 18.0+ dan npm 8.0+
- Python 3.8+ dan pip
- MySQL 8.0+ atau MariaDB 10.4+
- Git 2.20+

**Optional (untuk development):**
- VS Code atau IDE pilihan
- Postman untuk API testing
- MySQL Workbench untuk database management

## 🔧 Pre-Installation Setup

### 1. Install Node.js

#### Windows:
1. Download dari [nodejs.org](https://nodejs.org/)
2. Jalankan installer dan ikuti instruksi
3. Verify installation:
```cmd
node --version
npm --version
```

#### macOS:
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
```

#### Linux (Ubuntu/Debian):
```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### 2. Install Python

#### Windows:
1. Download dari [python.org](https://python.org/)
2. **Penting**: Centang "Add Python to PATH"
3. Install dengan opsi "Install pip"

#### macOS:
```bash
# Using Homebrew
brew install python3
```

#### Linux:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install python3 python3-pip

# CentOS/RHEL
sudo yum install python3 python3-pip
```

### 3. Install MySQL

#### Windows:
1. Download MySQL Installer dari [mysql.com](https://dev.mysql.com/downloads/installer/)
2. Pilih "Full" installation
3. Set root password yang kuat
4. Catat kredensial untuk konfigurasi nanti

#### macOS:
```bash
# Using Homebrew
brew install mysql
brew services start mysql

# Secure installation
mysql_secure_installation
```

#### Linux:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mysql-server

# Start dan enable service
sudo systemctl start mysql
sudo systemctl enable mysql

# Secure installation
sudo mysql_secure_installation
```

### 4. Install Git

#### Windows:
Download dari [git-scm.com](https://git-scm.com/download/win)

#### macOS:
```bash
# Using Homebrew
brew install git

# Or using Xcode Command Line Tools
xcode-select --install
```

#### Linux:
```bash
# Ubuntu/Debian
sudo apt install git

# CentOS/RHEL
sudo yum install git
```

## 📥 Installation Steps

### 1. Clone Repository

```bash
# Clone project
git clone https://github.com/YOUR_USERNAME/Real-Time-Emergency-Detection-System.git
cd Real-Time-Emergency-Detection-System

# Verify structure
ls -la
```

### 2. Install Backend Dependencies

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Check for vulnerabilities (optional)
npm audit

# If vulnerabilities found, fix them
npm audit fix
```

### 3. Install Frontend Dependencies

```bash
# Return to root directory
cd ..

# Install frontend dependencies
npm install

# Install additional development tools (optional)
npm install -g create-react-app
```

### 4. Install Python Dependencies

```bash
# Navigate to YOLO directory
cd Real-Time-Smoke-Fire-Detection-YOLO11

# Create virtual environment (recommended)
python -m venv yolo_env

# Activate virtual environment
# Windows:
yolo_env\Scripts\activate

# macOS/Linux:
source yolo_env/bin/activate

# Install dependencies
pip install -r requirements.txt

# Install additional packages for GPU support (optional)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
```

## 🗄️ Database Setup

### 1. Create Database

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE emergency_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Create application user
CREATE USER 'emergency_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON emergency_system.* TO 'emergency_user'@'localhost';
FLUSH PRIVILEGES;

# Exit MySQL
EXIT;
```

### 2. Import Database Schema

```bash
# From project root directory
mysql -u emergency_user -p emergency_system < database/complete_emergency_setup.sql

# Verify tables created
mysql -u emergency_user -p emergency_system -e "SHOW TABLES;"
```

### 3. Insert Sample Data (Optional)

```bash
# Insert sample data for testing
mysql -u emergency_user -p emergency_system < database/sample_data.sql
```

### 4. Verify Database Setup

```bash
# Check if all tables exist
mysql -u emergency_user -p emergency_system -e "
SELECT TABLE_NAME, TABLE_ROWS 
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'emergency_system';"
```

## ⚙️ Environment Configuration

### 1. Backend Environment

```bash
# Navigate to backend directory
cd backend

# Copy environment template
cp .env.example .env

# Edit .env file
nano .env  # or use your preferred editor
```

**Backend .env configuration:**
```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=emergency_user
DB_PASSWORD=your_secure_password
DB_NAME=emergency_system

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
JWT_EXPIRES_IN=24h

# Telegram Bot Configuration (akan diisi setelah setup bot)
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=

# File Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Security Configuration
BCRYPT_ROUNDS=12
SESSION_SECRET=your_session_secret_key

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

### 2. Frontend Environment

```bash
# Return to root directory
cd ..

# Copy environment template
cp .env.example .env

# Edit .env file
nano .env
```

**Frontend .env configuration:**
```bash
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_WS_URL=ws://localhost:5000

# App Configuration
REACT_APP_NAME=Emergency Detection System
REACT_APP_VERSION=1.0.0
REACT_APP_DESCRIPTION=Real-Time Emergency Detection & Security Management

# Feature Flags
REACT_APP_ENABLE_NOTIFICATIONS=true
REACT_APP_ENABLE_SOUND_ALERTS=true
REACT_APP_ENABLE_DARK_MODE=true
REACT_APP_DEBUG_MODE=false

# Analytics (optional)
REACT_APP_GOOGLE_ANALYTICS=
REACT_APP_SENTRY_DSN=

# Map Configuration (jika menggunakan maps)
REACT_APP_GOOGLE_MAPS_API_KEY=
```

### 3. YOLO Configuration

```bash
# Navigate to YOLO directory
cd Real-Time-Smoke-Fire-Detection-YOLO11

# Copy configuration template
cp config.example.py config.py

# Edit configuration
nano config.py
```

**YOLO config.py:**
```python
# Camera Configuration
CAMERA_CONFIGS = {
    'camera_1': {
        'source': 0,  # Webcam
        'name': 'Main Entrance',
        'location': 'Building A - Floor 1',
        'enabled': True
    },
    'camera_2': {
        'source': 'rtsp://admin:password@192.168.1.100/stream',
        'name': 'Parking Area',
        'location': 'Building A - Outdoor',
        'enabled': False
    }
}

# Model Configuration
MODEL_CONFIGS = {
    'fire': {
        'model_path': 'models/fire_detection.pt',
        'confidence_threshold': 0.7,
        'enabled': True
    },
    'smoke': {
        'model_path': 'models/smoke_detection.pt',
        'confidence_threshold': 0.6,
        'enabled': True
    },
    'violence': {
        'model_path': 'models/violence_detection.pt',
        'confidence_threshold': 0.8,
        'enabled': True
    }
}

# API Configuration
API_BASE_URL = 'http://localhost:5000/api'
API_TOKEN = 'your_api_token_here'  # Will be generated after first run

# Detection Configuration
DETECTION_INTERVAL = 0.1  # seconds
SAVE_DETECTIONS = True
DETECTION_SAVE_PATH = '../uploads/detections/'

# Performance Configuration
USE_GPU = True  # Set to False if no GPU available
MAX_DETECTION_QUEUE = 100
THREAD_COUNT = 4
```

## 🤖 YOLO Model Setup

### 1. Download YOLO Models

```bash
# Navigate to models directory
cd Real-Time-Smoke-Fire-Detection-YOLO11/models

# Create models directory if not exists
mkdir -p models

# Download pre-trained models (will be downloaded automatically on first run)
# Or manually download if needed
```

### 2. Verify YOLO Installation

```bash
# Test YOLO installation
cd Real-Time-Smoke-Fire-Detection-YOLO11

# Activate virtual environment
source yolo_env/bin/activate  # Linux/macOS
# or
yolo_env\Scripts\activate  # Windows

# Test detection script
python -c "
import cv2
import torch
from ultralytics import YOLO
print('OpenCV version:', cv2.__version__)
print('PyTorch version:', torch.__version__)
print('YOLO import successful')
"
```

### 3. Test Camera Access

```bash
# Test camera access
python test_camera.py

# If webcam test fails, check camera permissions
# Windows: Check Camera privacy settings
# macOS: Check System Preferences > Security & Privacy > Camera
# Linux: Check if user is in video group
sudo usermod -a -G video $USER
```

## 📱 Telegram Bot Configuration

### 1. Create Telegram Bot

1. Open Telegram dan cari **@BotFather**
2. Start conversation dan kirim `/newbot`
3. Ikuti instruksi untuk membuat bot baru:
   - Bot name: `Emergency Detection Bot`
   - Bot username: `your_emergency_bot` (harus unik)
4. Simpan token yang diberikan

### 2. Setup Bot Permissions

```
# Kirim command ke @BotFather:
/setprivacy
# Pilih bot Anda
# Pilih Disable - bot akan receive semua messages

/setcommands
# Pilih bot Anda
# Set commands:
start - Start the bot
status - Check system status
help - Show help information
```

### 3. Get Chat ID

**Method 1 - Personal Chat:**
```bash
# Kirim message ke bot Anda
# Kemudian akses URL:
https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates

# Cari chat.id dalam response JSON
```

**Method 2 - Group Chat:**
1. Tambahkan bot ke group
2. Kirim message yang mention bot: `@your_emergency_bot hello`
3. Akses URL yang sama untuk mendapatkan group chat ID

### 4. Update Environment Variables

```bash
# Edit backend .env
nano backend/.env

# Update Telegram configuration:
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=-1001234567890
```

### 5. Test Telegram Integration

```bash
# Test bot dari backend directory
cd backend
node test-telegram.js

# atau test dengan curl:
curl -X POST "https://api.telegram.org/bot<YOUR_TOKEN>/sendMessage" \
  -H "Content-Type: application/json" \
  -d '{"chat_id":"<YOUR_CHAT_ID>","text":"Test message from Emergency Detection System"}'
```

## 🔧 First Run

### 1. Create Upload Directories

```bash
# From project root
mkdir -p uploads/emergencies
mkdir -p uploads/profiles
mkdir -p uploads/temp
mkdir -p uploads/detections

# Set permissions (Linux/macOS)
chmod 755 uploads/
chmod 755 uploads/*

# Windows - ensure proper permissions in folder properties
```

### 2. Initialize Database with Admin User

```bash
# Navigate to backend
cd backend

# Run initialization script
node init-database.js

# Script will create:
# - Default admin user: admin@emergency.com / admin123
# - Sample security users
# - Basic system configuration
```

### 3. Start Backend Server

```bash
# From backend directory
npm run dev

# Or for production:
npm start

# Verify server is running:
# http://localhost:5000/api/health
```

### 4. Start Frontend Application

```bash
# From root directory
npm start

# Browser should automatically open:
# http://localhost:3000
```

### 5. Start YOLO Detection System

```bash
# Open new terminal
cd Real-Time-Smoke-Fire-Detection-YOLO11

# Activate virtual environment
source yolo_env/bin/activate  # Linux/macOS
# or
yolo_env\Scripts\activate  # Windows

# Start detection
python detect.py

# Should show:
# - Camera initialization
# - Model loading
# - Detection loop started
```

### 6. Test Complete System

1. **Login ke Dashboard:**
   ```
   URL: http://localhost:3000
   Email: admin@emergency.com
   Password: admin123
   ```

2. **Verify System Components:**
   - Dashboard shows system status
   - Emergency system shows empty list
   - YOLO terminal shows detection activity
   - Backend logs show API activity

3. **Test Detection:**
   - Show fire/smoke to camera
   - Check emergency appears in dashboard
   - Verify Telegram notification received

## 🔍 Troubleshooting

### Common Issues

#### 1. Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solutions:**
```bash
# Check if MySQL is running
# Windows:
services.msc  # Check MySQL80 service

# macOS:
brew services list | grep mysql

# Linux:
sudo systemctl status mysql

# Start MySQL if not running:
# Windows: Start service from services.msc
# macOS: brew services start mysql
# Linux: sudo systemctl start mysql

# Test connection:
mysql -u emergency_user -p emergency_system -e "SELECT 1;"
```

#### 2. Node.js Module Errors
```
Error: Cannot find module 'xyz'
```

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version  # Should be 18.0+
```

#### 3. Python Import Errors
```
ModuleNotFoundError: No module named 'ultralytics'
```

**Solutions:**
```bash
# Ensure virtual environment is activated
source yolo_env/bin/activate

# Reinstall requirements
pip install -r requirements.txt

# Check Python version
python --version  # Should be 3.8+

# Update pip
pip install --upgrade pip
```

#### 4. Camera Access Issues
```
Error: Could not initialize camera
```

**Solutions:**
```bash
# Test camera manually
python -c "
import cv2
cap = cv2.VideoCapture(0)
print('Camera opened:', cap.isOpened())
cap.release()
"

# Check camera permissions:
# Windows: Settings > Privacy > Camera
# macOS: System Preferences > Security & Privacy > Camera
# Linux: Add user to video group
sudo usermod -a -G video $USER
```

#### 5. Port Already in Use
```
Error: listen EADDRINUSE :::3000
```

**Solutions:**
```bash
# Find process using port
# Windows:
netstat -ano | findstr :3000

# macOS/Linux:
lsof -ti:3000

# Kill process
# Windows:
taskkill /PID <PID> /F

# macOS/Linux:
kill -9 <PID>

# Or use different port:
PORT=3001 npm start
```

#### 6. JWT Token Issues
```
Error: JsonWebTokenError: invalid signature
```

**Solutions:**
```bash
# Generate new JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Update .env with new JWT_SECRET
# Restart backend server
```

### Performance Optimization

#### 1. Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX idx_emergencies_status ON active_emergencies(status);
CREATE INDEX idx_emergencies_type ON active_emergencies(type);
CREATE INDEX idx_emergencies_created ON active_emergencies(created_at);

-- Check query performance
EXPLAIN SELECT * FROM active_emergencies WHERE status = 'active';
```

#### 2. YOLO Performance
```python
# In config.py, adjust for your hardware:

# For low-end systems:
DETECTION_INTERVAL = 0.5  # Reduce detection frequency
USE_GPU = False
THREAD_COUNT = 2

# For high-end systems:
DETECTION_INTERVAL = 0.05  # Increase detection frequency
USE_GPU = True
THREAD_COUNT = 8
```

#### 3. Frontend Performance
```bash
# Enable production build optimizations
npm run build

# Analyze bundle size
npm install -g webpack-bundle-analyzer
npx webpack-bundle-analyzer build/static/js/*.js
```

## 🚀 Production Deployment

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install nginx certbot python3-certbot-nginx

# Install PM2 for process management
npm install -g pm2
```

### 2. SSL Certificate

```bash
# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Test renewal
sudo certbot renew --dry-run

# Setup auto-renewal
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

### 3. Nginx Configuration

```nginx
# /etc/nginx/sites-available/emergency-system
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # Frontend
    location / {
        root /var/www/emergency-system/build;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # File uploads
    location /uploads {
        root /var/www/emergency-system;
        expires 1y;
    }
}
```

### 4. PM2 Ecosystem

```javascript
// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'emergency-backend',
      script: 'backend/server.js',
      cwd: '/var/www/emergency-system',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      log_file: '/var/log/emergency-system/backend.log',
      error_file: '/var/log/emergency-system/backend-error.log',
      out_file: '/var/log/emergency-system/backend-out.log'
    },
    {
      name: 'yolo-detection',
      script: 'Real-Time-Smoke-Fire-Detection-YOLO11/detect.py',
      cwd: '/var/www/emergency-system',
      interpreter: 'python3',
      instances: 1,
      env: {
        PYTHONPATH: '/var/www/emergency-system/Real-Time-Smoke-Fire-Detection-YOLO11'
      },
      log_file: '/var/log/emergency-system/yolo.log',
      error_file: '/var/log/emergency-system/yolo-error.log',
      out_file: '/var/log/emergency-system/yolo-out.log'
    }
  ]
};
```

### 5. Deploy Script

```bash
#!/bin/bash
# deploy.sh

set -e

echo "Starting deployment..."

# Pull latest code
git pull origin main

# Install/update dependencies
npm install --production
cd backend && npm install --production && cd ..

# Build frontend
npm run build

# Update database if needed
mysql -u emergency_user -p emergency_system < database/migrations/latest.sql

# Restart services
pm2 restart ecosystem.config.js

# Clear caches
pm2 flush

echo "Deployment completed successfully!"
```

### 6. Monitoring Setup

```bash
# Install monitoring tools
npm install -g pm2-logrotate
pm2 install pm2-server-monit

# Setup log rotation
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 10

# Setup monitoring dashboard
pm2 monitor
```

Setelah mengikuti panduan ini, sistem Emergency Detection Anda akan berjalan dengan sempurna! 🎉
