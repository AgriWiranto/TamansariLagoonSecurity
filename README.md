# 🚨 Real-Time Emergency Detection & Security Management System

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB.svg)
![Node.js](https://img.shields.io/badge/Node.js-18.0+-green.svg)
![YOLO](https://img.shields.io/badge/YOLO-v11-orange.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 📋 Daftar Isi

- [Gambaran Umum](#-gambaran-umum)
- [Fitur Utama](#-fitur-utama)
- [Arsitektur Sistem](#-arsitektur-sistem)
- [Teknologi](#-teknologi)
- [Instalasi](#-instalasi)
- [Konfigurasi](#-konfigurasi)
- [Penggunaan](#-penggunaan)
- [API Documentation](#-api-documentation)
- [Struktur Proyek](#-struktur-proyek)
- [Screenshot](#-screenshot)
- [Troubleshooting](#-troubleshooting)
- [Kontribusi](#-kontribusi)
- [Lisensi](#-lisensi)

## 🎯 Gambaran Umum

**Real-Time Emergency Detection & Security Management System** adalah sistem keamanan pintar yang mengintegrasikan deteksi objek real-time menggunakan YOLO v11 dengan dashboard manajemen keamanan yang komprehensif. Sistem ini mampu mendeteksi api, asap, dan kekerasan secara real-time dari feed kamera CCTV dengan notifikasi instant melalui Telegram.

### 🌟 Keunggulan Sistem

- **Deteksi Multi-Object Real-Time**: Fire, Smoke, Violence detection dengan YOLO v11
- **Integrasi Telegram**: Notifikasi instant dengan gambar dan lokasi
- **Dashboard Interaktif**: Interface modern dengan Material-UI dan animasi
- **Database Real-Time**: Tracking emergency yang tersinkronisasi
- **Security Management**: Sistem manajemen patroli dan tim keamanan
- **Mobile Responsive**: Dashboard yang optimal di semua perangkat
- **High Performance**: Optimasi FPS tinggi untuk deteksi real-time

## ⭐ Fitur Utama

### 🔥 Deteksi Emergency Real-Time
- **Fire Detection**: Deteksi api dengan akurasi tinggi
- **Smoke Detection**: Identifikasi asap dengan berbagai kondisi pencahayaan
- **Violence Detection**: Deteksi kekerasan dan aktivitas mencurigakan
- **Real-Time Processing**: Pemrosesan video stream dengan latensi minimal

### 📱 Notifikasi & Alert System
- **Telegram Integration**: Kirim notifikasi langsung ke grup/channel
- **Image Capture**: Screenshot otomatis saat deteksi
- **Location Tracking**: Informasi lokasi kamera yang mendeteksi
- **Alert Prioritization**: Sistem prioritas berdasarkan jenis emergency

### 🖥️ Security Dashboard
- **Live Statistics**: Monitoring real-time sistem keamanan
- **Emergency Management**: Kelola dan respons emergency aktif
- **Patrol System**: Manajemen patroli dan jadwal keamanan
- **User Management**: Sistem pengelolaan tim keamanan
- **Interactive Analytics**: Grafik dan statistik interaktif

### 🔧 Administration Tools
- **System Monitoring**: Health check sistem dan kamera
- **Configuration Management**: Pengaturan sistem terpusat
- **Database Administration**: Kelola data emergency dan user
- **Performance Optimization**: Tools optimasi sistem

## 🏗️ Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                             │
├─────────────────┬─────────────────┬─────────────────────────┤
│   React Web     │   Mobile App    │   Telegram Bot          │
│   Dashboard     │   (Future)      │   Notifications         │
└─────────────────┴─────────────────┴─────────────────────────┘
                           │
┌─────────────────────────────────────────────────────────────┐
│                    API LAYER                                │
├─────────────────┬─────────────────┬─────────────────────────┤
│   REST API      │   WebSocket     │   Authentication        │
│   Express.js    │   Real-time     │   JWT & Sessions        │
└─────────────────┴─────────────────┴─────────────────────────┘
                           │
┌─────────────────────────────────────────────────────────────┐
│                 BUSINESS LOGIC                              │
├─────────────────┬─────────────────┬─────────────────────────┤
│   Emergency     │   User          │   Notification          │
│   Management    │   Management    │   Service               │
└─────────────────┴─────────────────┴─────────────────────────┘
                           │
┌─────────────────────────────────────────────────────────────┐
│                 DETECTION ENGINE                            │
├─────────────────┬─────────────────┬─────────────────────────┤
│   YOLO v11      │   OpenCV        │   Image Processing      │
│   AI Model      │   Computer      │   Frame Analysis        │
│                 │   Vision        │                         │
└─────────────────┴─────────────────┴─────────────────────────┘
                           │
┌─────────────────────────────────────────────────────────────┐
│                   DATA LAYER                                │
├─────────────────┬─────────────────┬─────────────────────────┤
│   MySQL         │   File Storage  │   Cache Layer           │
│   Database      │   Images/Logs   │   Redis (Future)        │
└─────────────────┴─────────────────┴─────────────────────────┘
```

## 🛠️ Teknologi

### Frontend
- **React 18.2.0** - User Interface Library
- **Material-UI (MUI) 5.x** - Component Library & Design System
- **React Router 6.x** - Navigation & Routing
- **Axios** - HTTP Client
- **React Hooks** - State Management
- **CSS-in-JS** - Styling dengan emotion

### Backend
- **Node.js 18+** - Runtime Environment
- **Express.js 4.x** - Web Framework
- **MySQL 8.0** - Primary Database
- **JWT** - Authentication
- **Bcrypt** - Password Hashing
- **Multer** - File Upload Handling

### AI & Computer Vision
- **YOLO v11** - Object Detection Model
- **OpenCV** - Computer Vision Processing
- **Python 3.8+** - AI Processing Runtime
- **NumPy** - Numerical Computing
- **Pillow** - Image Processing

### DevOps & Tools
- **Git** - Version Control
- **npm/yarn** - Package Management
- **VS Code** - Development Environment
- **Postman** - API Testing

### External Services
- **Telegram Bot API** - Notification Service
- **CCTV/IP Camera** - Video Input Source

## 🚀 Instalasi

### Prasyarat Sistem

Pastikan sistem Anda memiliki:

```bash
# Node.js & npm
node --version  # v18.0.0 atau lebih tinggi
npm --version   # v8.0.0 atau lebih tinggi

# Python untuk YOLO
python --version  # v3.8.0 atau lebih tinggi
pip --version

# MySQL Database
mysql --version  # v8.0 atau lebih tinggi

# Git
git --version
```

### 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/Real-Time-Emergency-Detection-System.git
cd Real-Time-Emergency-Detection-System
```

### 2. Setup Backend

```bash
# Masuk ke direktori backend
cd backend

# Install dependencies
npm install

# Setup database
mysql -u root -p < database/complete_emergency_setup.sql

# Konfigurasi environment
cp .env.example .env
# Edit .env dengan konfigurasi database dan Telegram bot Anda
```

### 3. Setup Frontend

```bash
# Kembali ke root directory
cd ..

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env dengan konfigurasi API endpoints
```

### 4. Setup YOLO Detection

```bash
# Masuk ke direktori YOLO
cd Real-Time-Smoke-Fire-Detection-YOLO11

# Install Python dependencies
pip install -r requirements.txt

# Download YOLO models jika belum ada
# Models akan didownload otomatis saat pertama kali dijalankan
```

### 5. Konfigurasi Database

```sql
-- Buat database
CREATE DATABASE emergency_system;

-- Import schema
USE emergency_system;
SOURCE database/complete_emergency_setup.sql;

-- Buat user untuk aplikasi
CREATE USER 'emergency_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON emergency_system.* TO 'emergency_user'@'localhost';
FLUSH PRIVILEGES;
```

## ⚙️ Konfigurasi

### Environment Variables

#### Backend (.env)
```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=emergency_user
DB_PASSWORD=your_password
DB_NAME=emergency_system

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=24h

# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id

# Server Configuration
PORT=5000
NODE_ENV=development

# File Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

#### Frontend (.env)
```bash
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_WS_URL=ws://localhost:5000

# App Configuration
REACT_APP_NAME=Emergency Detection System
REACT_APP_VERSION=1.0.0

# Feature Flags
REACT_APP_ENABLE_NOTIFICATIONS=true
REACT_APP_ENABLE_SOUND_ALERTS=true
REACT_APP_DEBUG_MODE=false
```

### Telegram Bot Setup

1. **Buat Bot Telegram**:
   ```
   1. Chat dengan @BotFather di Telegram
   2. Gunakan command /newbot
   3. Ikuti instruksi untuk membuat bot
   4. Simpan token yang diberikan
   ```

2. **Setup Webhook/Polling**:
   ```javascript
   // Backend akan menggunakan polling mode secara default
   // Untuk production, gunakan webhook mode
   ```

3. **Dapatkan Chat ID**:
   ```
   1. Tambahkan bot ke grup atau chat
   2. Kirim pesan ke bot
   3. Akses https://api.telegram.org/bot<TOKEN>/getUpdates
   4. Cari chat.id dalam response
   ```

### Camera Configuration

```javascript
// Konfigurasi kamera di Real-Time-Smoke-Fire-Detection-YOLO11/config.py
CAMERA_CONFIGS = {
    'camera_1': {
        'source': 0,  // Webcam atau IP camera URL
        'name': 'Main Entrance',
        'location': 'Building A - Floor 1'
    },
    'camera_2': {
        'source': 'rtsp://admin:password@192.168.1.100/stream',
        'name': 'Parking Area',
        'location': 'Building A - Outdoor'
    }
}
```

## 🎮 Penggunaan

### 1. Menjalankan Sistem

#### Development Mode

**Terminal 1 - Backend**:
```bash
cd backend
npm run dev
# atau
node server.js
```

**Terminal 2 - Frontend**:
```bash
npm start
# Akan membuka http://localhost:3000
```

**Terminal 3 - YOLO Detection**:
```bash
cd Real-Time-Smoke-Fire-Detection-YOLO11
python detect.py
```

#### Production Mode

```bash
# Build frontend
npm run build

# Start backend dengan PM2
pm2 start backend/server.js --name "emergency-backend"

# Start YOLO detection
pm2 start Real-Time-Smoke-Fire-Detection-YOLO11/detect.py --name "yolo-detection" --interpreter python
```

### 2. Akses Dashboard

1. **Login**: Buka `http://localhost:3000` dan login dengan:
   ```
   Email: admin@emergency.com
   Password: admin123
   ```

2. **Dashboard Utama**: Overview sistem keamanan
3. **Emergency System**: Kelola emergency aktif
4. **Security Dashboard**: Monitoring real-time
5. **Users**: Manajemen pengguna
6. **Patrol**: Sistem patroli

### 3. Monitoring Emergency

1. **Real-Time Detection**: Lihat deteksi langsung di dashboard
2. **Alert Management**: Kelola dan respons alert
3. **History**: Lihat riwayat emergency
4. **Analytics**: Analisis pola dan statistik

## 📡 API Documentation

### Authentication Endpoints

#### POST /api/auth/login
Login user ke sistem.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin"
  }
}
```

#### POST /api/auth/register
Registrasi user baru.

**Request**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "security"
}
```

### Emergency Endpoints

#### GET /api/emergencies
Dapatkan semua emergency aktif.

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "fire",
      "status": "active",
      "location": "Building A - Floor 2",
      "detected_at": "2025-09-01T10:30:00Z",
      "confidence": 0.95,
      "image_path": "/uploads/emergency_1.jpg"
    }
  ]
}
```

#### POST /api/emergencies
Buat emergency baru (biasanya dipanggil oleh sistem deteksi).

**Request**:
```json
{
  "type": "fire",
  "location": "Building A - Floor 2",
  "confidence": 0.95,
  "image_path": "/uploads/detection.jpg",
  "camera_id": "camera_1"
}
```

#### PUT /api/emergencies/:id/status
Update status emergency.

**Request**:
```json
{
  "status": "resolved",
  "resolved_by": 1,
  "notes": "False alarm - steam from kitchen"
}
```

### User Management Endpoints

#### GET /api/users
Dapatkan semua users.

#### POST /api/users
Buat user baru.

#### PUT /api/users/:id
Update data user.

#### DELETE /api/users/:id
Hapus user.

### Patrol Endpoints

#### GET /api/patrols
Dapatkan semua patrol.

#### POST /api/patrols
Buat patrol baru.

#### PUT /api/patrols/:id/complete
Selesaikan patrol.

## 📁 Struktur Proyek

```
Real-Time-Emergency-Detection-System/
├── 📁 backend/                          # Backend API Server
│   ├── 📁 config/                       # Konfigurasi database & app
│   │   ├── database.js                  # Setup koneksi database
│   │   └── auth.js                      # Konfigurasi authentication
│   ├── 📁 middleware/                   # Express middleware
│   │   ├── auth.js                      # JWT authentication
│   │   ├── upload.js                    # File upload handler
│   │   └── errorHandler.js              # Error handling
│   ├── 📁 routes/                       # API routes
│   │   ├── auth.js                      # Authentication routes
│   │   ├── emergencies.js               # Emergency management
│   │   ├── users.js                     # User management
│   │   ├── patrols.js                   # Patrol system
│   │   └── dashboard.js                 # Dashboard data
│   ├── 📁 services/                     # Business logic
│   │   ├── telegramService.js           # Telegram notifications
│   │   ├── emergencyService.js          # Emergency handling
│   │   └── emailService.js              # Email notifications
│   ├── 📁 utils/                        # Utility functions
│   │   ├── logger.js                    # Logging system
│   │   └── helpers.js                   # Helper functions
│   ├── server.js                        # Main server file
│   ├── package.json                     # Dependencies
│   └── .env.example                     # Environment template
│
├── 📁 src/                              # Frontend React App
│   ├── 📁 components/                   # Reusable components
│   │   ├── 📁 common/                   # Common UI components
│   │   │   ├── Sidebar.jsx              # Navigation sidebar
│   │   │   ├── Header.jsx               # Top header
│   │   │   └── LoadingSpinner.jsx       # Loading component
│   │   ├── 📁 auth/                     # Authentication components
│   │   │   ├── LoginForm.jsx            # Login form
│   │   │   └── ProtectedRoute.jsx       # Route protection
│   │   └── 📁 emergency/                # Emergency components
│   │       ├── EmergencyCard.jsx        # Emergency display card
│   │       ├── AlertModal.jsx           # Alert modal
│   │       └── StatusBadge.jsx          # Status indicator
│   ├── 📁 scenes/                       # Page components
│   │   ├── 📁 dashboard/                # Main dashboard
│   │   │   └── index.jsx                # Dashboard overview
│   │   ├── 📁 emergency-system/         # Emergency management
│   │   │   └── index.jsx                # Emergency system page
│   │   ├── 📁 security-dashboard/       # Security monitoring
│   │   │   └── index.jsx                # Security dashboard
│   │   ├── 📁 users/                    # User management
│   │   │   ├── index.jsx                # Users list
│   │   │   └── UserForm.jsx             # User form
│   │   └── 📁 patrol/                   # Patrol system
│   │       ├── index.jsx                # Patrol management
│   │       └── PatrolForm.jsx           # Patrol form
│   ├── 📁 hooks/                        # Custom React hooks
│   │   ├── useAuth.js                   # Authentication hook
│   │   ├── useEmergencyData.js          # Emergency data hook
│   │   └── useWebSocket.js              # WebSocket hook
│   ├── 📁 services/                     # API services
│   │   ├── api.js                       # API client setup
│   │   ├── authService.js               # Auth API calls
│   │   ├── emergencyService.js          # Emergency API calls
│   │   └── userService.js               # User API calls
│   ├── 📁 utils/                        # Utility functions
│   │   ├── constants.js                 # App constants
│   │   ├── helpers.js                   # Helper functions
│   │   └── validators.js                # Form validators
│   ├── 📁 theme/                        # Material-UI theme
│   │   ├── index.js                     # Theme configuration
│   │   └── components.js                # Component overrides
│   ├── App.js                           # Main App component
│   ├── index.js                         # App entry point
│   └── package.json                     # Dependencies
│
├── 📁 Real-Time-Smoke-Fire-Detection-YOLO11/  # AI Detection Engine
│   ├── 📁 models/                       # YOLO model files
│   │   ├── fire_detection.pt            # Fire detection model
│   │   ├── smoke_detection.pt           # Smoke detection model
│   │   └── violence_detection.pt        # Violence detection model
│   ├── 📁 utils/                        # Detection utilities
│   │   ├── detection.py                 # Detection logic
│   │   ├── preprocessing.py             # Image preprocessing
│   │   └── postprocessing.py            # Result processing
│   ├── detect.py                        # Main detection script
│   ├── config.py                        # Detection configuration
│   ├── requirements.txt                 # Python dependencies
│   └── README.md                        # YOLO documentation
│
├── 📁 database/                         # Database files
│   ├── complete_emergency_setup.sql     # Complete database schema
│   ├── emergency_procedures_views.sql   # Database views
│   ├── sample_data.sql                  # Sample data
│   └── migrations/                      # Database migrations
│       ├── 001_initial_schema.sql       # Initial schema
│       ├── 002_add_patrol_system.sql    # Patrol system
│       └── 003_add_notifications.sql    # Notification system
│
├── 📁 uploads/                          # File uploads
│   ├── 📁 emergencies/                  # Emergency images
│   ├── 📁 profiles/                     # User profile images
│   └── 📁 temp/                         # Temporary files
│
├── 📁 public/                           # Static files
│   ├── index.html                       # HTML template
│   ├── favicon.ico                      # App icon
│   └── manifest.json                    # PWA manifest
│
├── 📁 docs/                             # Documentation
│   ├── API.md                           # API documentation
│   ├── INSTALLATION.md                  # Installation guide
│   ├── DEPLOYMENT.md                    # Deployment guide
│   └── CONTRIBUTING.md                  # Contribution guide
│
├── 📁 scripts/                          # Utility scripts
│   ├── setup.js                         # Setup script
│   ├── seed-database.js                 # Database seeding
│   └── backup.js                        # Backup script
│
├── 📄 README.md                         # Main documentation
├── 📄 package.json                      # Main dependencies
├── 📄 .gitignore                        # Git ignore rules
├── 📄 .env.example                      # Environment template
└── 📄 LICENSE                           # License file
```

## 📸 Screenshot

### Dashboard Utama
![Dashboard](docs/images/dashboard.png)
*Overview sistem dengan statistik real-time dan monitoring status*

### Security Dashboard
![Security Dashboard](docs/images/security-dashboard.png)
*Dashboard keamanan dengan live monitoring dan emergency management*

### Emergency System
![Emergency System](docs/images/emergency-system.png)
*Sistem manajemen emergency dengan live updates dan notifikasi*

### YOLO Detection
![YOLO Detection](docs/images/yolo-detection.png)
*Real-time detection dengan bounding boxes dan confidence scores*

### Mobile Interface
![Mobile](docs/images/mobile.png)
*Interface responsif untuk akses mobile*

## 🔧 Troubleshooting

### Masalah Umum

#### 1. Database Connection Error
```bash
Error: connect ECONNREFUSED 127.0.0.1:3306
```
**Solusi**:
- Pastikan MySQL service berjalan
- Periksa kredensial database di `.env`
- Pastikan database `emergency_system` sudah dibuat

#### 2. YOLO Model Loading Error
```bash
Error: [Errno 2] No such file or directory: 'models/fire_detection.pt'
```
**Solusi**:
- Download model YOLO yang diperlukan
- Pastikan path model di `config.py` benar
- Jalankan script `download_models.py` jika tersedia

#### 3. Telegram Bot Not Responding
```bash
Error: 401 Unauthorized
```
**Solusi**:
- Periksa `TELEGRAM_BOT_TOKEN` di `.env`
- Pastikan bot telah dibuat dengan @BotFather
- Verifikasi `TELEGRAM_CHAT_ID` benar

#### 4. Frontend Build Error
```bash
Module not found: Can't resolve '@mui/material'
```
**Solusi**:
```bash
rm -rf node_modules package-lock.json
npm install
```

#### 5. Port Already in Use
```bash
Error: listen EADDRINUSE: address already in use :::3000
```
**Solusi**:
```bash
# Cari dan kill proses yang menggunakan port
lsof -ti:3000 | xargs kill -9

# Atau gunakan port lain
PORT=3001 npm start
```

### Debug Mode

Untuk debugging, aktifkan mode debug:

```bash
# Backend
DEBUG=* node server.js

# Frontend
REACT_APP_DEBUG_MODE=true npm start
```

### Monitoring Logs

```bash
# Backend logs
tail -f backend/logs/app.log

# YOLO detection logs
tail -f Real-Time-Smoke-Fire-Detection-YOLO11/logs/detection.log

# System logs
journalctl -u emergency-system -f
```

## 🚀 Deployment

### Deployment ke Production

#### 1. Persiapan Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Python
sudo apt install python3 python3-pip

# Install MySQL
sudo apt install mysql-server

# Install PM2
sudo npm install -g pm2
```

#### 2. Deploy Application

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/Real-Time-Emergency-Detection-System.git
cd Real-Time-Emergency-Detection-System

# Install dependencies
npm install
cd backend && npm install && cd ..

# Build frontend
npm run build

# Setup environment
cp .env.example .env
# Edit .env dengan konfigurasi production

# Setup database
mysql -u root -p < database/complete_emergency_setup.sql

# Start dengan PM2
pm2 start ecosystem.config.js
```

#### 3. Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /path/to/build;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY backend/package*.json ./backend/

# Install dependencies
RUN npm install
RUN cd backend && npm install

# Copy source code
COPY . .

# Build frontend
RUN npm run build

EXPOSE 3000 5000

CMD ["npm", "run", "start:production"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
      - "5000:5000"
    environment:
      - NODE_ENV=production
    depends_on:
      - mysql
  
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: emergency_system
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

volumes:
  mysql_data:
```

## 🤝 Kontribusi

Kami menyambut kontribusi dari komunitas! Berikut cara berkontribusi:

### Cara Berkontribusi

1. **Fork Repository**
2. **Buat Feature Branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit Changes** (`git commit -m 'Add some AmazingFeature'`)
4. **Push ke Branch** (`git push origin feature/AmazingFeature`)
5. **Buat Pull Request**

### Code Style

- Gunakan ESLint dan Prettier untuk formatting
- Follow React best practices
- Tulis tests untuk fitur baru
- Update dokumentasi jika diperlukan

### Reporting Issues

Gunakan GitHub Issues untuk:
- Bug reports
- Feature requests
- Documentation improvements

Template issue:
```
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior.

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment:**
- OS: [e.g. Windows 10]
- Browser: [e.g. Chrome 91]
- Node Version: [e.g. 18.0.0]
```

## 📄 Lisensi

Proyek ini dilisensikan di bawah **MIT License** - lihat file [LICENSE](LICENSE) untuk detail.

```
MIT License

Copyright (c) 2025 Real-Time Emergency Detection System

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 📞 Kontak & Support

- **Email**: [your-email@domain.com](mailto:your-email@domain.com)
- **GitHub Issues**: [Issues Page](https://github.com/YOUR_USERNAME/Real-Time-Emergency-Detection-System/issues)
- **Discord**: [Join our community](https://discord.gg/your-server)
- **Documentation**: [Full Documentation](https://your-docs-site.com)

---

## 🙏 Acknowledgments

- **YOLO Team** untuk model object detection yang powerful
- **Material-UI Team** untuk component library yang excellent
- **React Community** untuk ecosystem yang luar biasa
- **OpenCV Contributors** untuk computer vision tools
- **Telegram Bot API** untuk notification service

---

<div align="center">
<b>⭐ Jika proyek ini membantu Anda, jangan lupa berikan star! ⭐</b>

![Visitor Count](https://visitor-badge.laobi.icu/badge?page_id=YOUR_USERNAME.Real-Time-Emergency-Detection-System)

</div>
