# 🚀 Deployment Guide

Panduan lengkap deployment Real-Time Emergency Detection System untuk production environment.

## 📋 Table of Contents

- [Overview](#overview)
- [Server Requirements](#server-requirements)
- [Deployment Options](#deployment-options)
- [Manual Deployment](#manual-deployment)
- [Docker Deployment](#docker-deployment)
- [Cloud Deployment](#cloud-deployment)
- [Database Setup](#database-setup)
- [SSL Configuration](#ssl-configuration)
- [Monitoring & Logging](#monitoring--logging)
- [Backup Strategy](#backup-strategy)
- [Performance Optimization](#performance-optimization)
- [Security Hardening](#security-hardening)
- [Maintenance](#maintenance)

## 🎯 Overview

Emergency Detection System dapat di-deploy dalam berbagai environment:

- **Development**: Local machine untuk testing
- **Staging**: Pre-production environment untuk UAT
- **Production**: Live environment untuk end users
- **Cloud**: AWS, Google Cloud, Azure deployment
- **On-Premise**: Private server deployment

## 🖥️ Server Requirements

### Minimum Production Requirements

```yaml
CPU: 4 cores (Intel i5 equivalent)
RAM: 8 GB
Storage: 100 GB SSD
Network: 100 Mbps
OS: Ubuntu 20.04 LTS / CentOS 8
```

### Recommended Production Requirements

```yaml
CPU: 8 cores (Intel i7 equivalent)
RAM: 16 GB
Storage: 200 GB NVMe SSD
Network: 1 Gbps
GPU: NVIDIA GTX 1660 atau lebih tinggi (untuk YOLO acceleration)
OS: Ubuntu 22.04 LTS
```

### Multi-Server Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Load Balancer │    │   Web Server    │    │  Database Server│
│    (Nginx)      │────│   (Node.js)     │────│    (MySQL)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                       ┌─────────────────┐
                       │  AI Server      │
                       │  (YOLO/Python)  │
                       └─────────────────┘
```

## 🌐 Deployment Options

### Option 1: Single Server (Recommended untuk start)
- Semua komponen dalam satu server
- Mudah setup dan maintenance
- Cost-effective untuk small-medium scale

### Option 2: Multi-Server
- Web server, database, dan AI processing terpisah
- Better performance dan scalability
- Higher availability

### Option 3: Container-based (Docker)
- Isolated environments
- Easy scaling dan deployment
- Consistent across environments

### Option 4: Cloud Native
- Kubernetes orchestration
- Auto-scaling capabilities
- Cloud-managed services

## 📦 Manual Deployment

### 1. Server Preparation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install essential packages
sudo apt install -y curl wget git unzip software-properties-common

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Python 3.9+
sudo apt install -y python3 python3-pip python3-venv

# Install MySQL 8.0
sudo apt install -y mysql-server

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2

# Install certbot for SSL
sudo apt install -y certbot python3-certbot-nginx
```

### 2. Create Application User

```bash
# Create dedicated user
sudo adduser emergency --disabled-password --gecos ""

# Add to necessary groups
sudo usermod -aG video emergency
sudo usermod -aG audio emergency

# Setup sudo access (if needed)
sudo usermod -aG sudo emergency

# Switch to application user
sudo su - emergency
```

### 3. Deploy Application Code

```bash
# Clone repository
cd /home/emergency
git clone https://github.com/YOUR_USERNAME/Real-Time-Emergency-Detection-System.git app
cd app

# Set proper ownership
sudo chown -R emergency:emergency /home/emergency/app

# Create necessary directories
mkdir -p uploads/{emergencies,profiles,temp,detections}
mkdir -p logs
mkdir -p backups
```

### 4. Install Dependencies

```bash
# Backend dependencies
cd backend
npm ci --only=production

# Frontend build
cd ..
npm ci
npm run build

# Python dependencies
cd Real-Time-Smoke-Fire-Detection-YOLO11
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 5. Environment Configuration

```bash
# Backend environment
cp backend/.env.example backend/.env
nano backend/.env
```

**Production .env:**
```bash
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=emergency_user
DB_PASSWORD=STRONG_PASSWORD_HERE
DB_NAME=emergency_system

# Server
PORT=5000
NODE_ENV=production

# Security
JWT_SECRET=GENERATE_STRONG_SECRET_64_CHARS_OR_MORE
SESSION_SECRET=GENERATE_ANOTHER_STRONG_SECRET

# Telegram
TELEGRAM_BOT_TOKEN=YOUR_BOT_TOKEN
TELEGRAM_CHAT_ID=YOUR_CHAT_ID

# File Upload
UPLOAD_PATH=/home/emergency/app/uploads
MAX_FILE_SIZE=20971520

# CORS
CORS_ORIGIN=https://your-domain.com

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=1000

# Logging
LOG_LEVEL=info
LOG_FILE=/home/emergency/app/logs/app.log
```

### 6. Database Setup

```bash
# Secure MySQL installation
sudo mysql_secure_installation

# Create database and user
sudo mysql -u root -p << EOF
CREATE DATABASE emergency_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'emergency_user'@'localhost' IDENTIFIED BY 'STRONG_PASSWORD_HERE';
GRANT ALL PRIVILEGES ON emergency_system.* TO 'emergency_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
EOF

# Import schema
mysql -u emergency_user -p emergency_system < database/complete_emergency_setup.sql

# Create admin user
cd backend
node scripts/create-admin.js
```

### 7. PM2 Process Manager Setup

```bash
# Create PM2 ecosystem file
nano ecosystem.config.js
```

**ecosystem.config.js:**
```javascript
module.exports = {
  apps: [
    {
      name: 'emergency-backend',
      script: 'backend/server.js',
      cwd: '/home/emergency/app',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      log_file: '/home/emergency/app/logs/backend.log',
      error_file: '/home/emergency/app/logs/backend-error.log',
      out_file: '/home/emergency/app/logs/backend-out.log',
      time: true,
      max_memory_restart: '1G',
      node_args: '--max_old_space_size=1024'
    },
    {
      name: 'yolo-detection',
      script: 'detect.py',
      cwd: '/home/emergency/app/Real-Time-Smoke-Fire-Detection-YOLO11',
      interpreter: '/home/emergency/app/Real-Time-Smoke-Fire-Detection-YOLO11/venv/bin/python',
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      env: {
        PYTHONPATH: '/home/emergency/app/Real-Time-Smoke-Fire-Detection-YOLO11',
        CUDA_VISIBLE_DEVICES: '0'
      },
      log_file: '/home/emergency/app/logs/yolo.log',
      error_file: '/home/emergency/app/logs/yolo-error.log',
      out_file: '/home/emergency/app/logs/yolo-out.log',
      time: true,
      max_memory_restart: '2G'
    }
  ]
};
```

```bash
# Start applications with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup

# Enable PM2 resurrection
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u emergency --hp /home/emergency
```

### 8. Nginx Configuration

```bash
# Create site configuration
sudo nano /etc/nginx/sites-available/emergency-system
```

**Nginx Configuration:**
```nginx
# Rate limiting
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;

# Upstream backend
upstream backend {
    least_conn;
    server 127.0.0.1:5000;
    keepalive 32;
}

server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 10240;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/x-javascript
        application/xml+rss
        application/javascript
        application/json;

    # Frontend static files
    location / {
        root /home/emergency/app/build;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
            access_log off;
        }
    }

    # API endpoints
    location /api/ {
        # Rate limiting
        limit_req zone=api burst=20 nodelay;
        
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }

    # Authentication endpoints with stricter rate limiting
    location /api/auth/ {
        limit_req zone=auth burst=5 nodelay;
        
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # File uploads
    location /uploads/ {
        alias /home/emergency/app/uploads/;
        expires 1y;
        add_header Cache-Control "public";
        
        # Restrict file access
        location ~ \.(php|php3|php4|php5|phtml|pl|py|jsp|asp|sh|cgi)$ {
            deny all;
        }
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Security - deny access to sensitive files
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
    }

    location ~ /\.git {
        deny all;
        access_log off;
        log_not_found off;
    }

    # Logs
    access_log /var/log/nginx/emergency-system.access.log;
    error_log /var/log/nginx/emergency-system.error.log;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/emergency-system /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Start Nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 9. SSL Certificate Setup

```bash
# Get SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Test renewal
sudo certbot renew --dry-run

# Setup auto-renewal
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

## 🐳 Docker Deployment

### 1. Create Dockerfiles

**Backend Dockerfile:**
```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Create uploads directory
RUN mkdir -p uploads logs

# Expose port
EXPOSE 5000

# Start application
CMD ["node", "server.js"]
```

**Frontend Dockerfile:**
```dockerfile
# Dockerfile
FROM node:18-alpine as build

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy build files
COPY --from=build /app/build /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

**YOLO Dockerfile:**
```dockerfile
# Real-Time-Smoke-Fire-Detection-YOLO11/Dockerfile
FROM python:3.9-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libopencv-dev \
    python3-opencv \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY . .

# Start detection
CMD ["python", "detect.py"]
```

### 2. Docker Compose Configuration

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf
      - /etc/letsencrypt:/etc/letsencrypt:ro
    restart: unless-stopped

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DB_HOST=mysql
      - DB_USER=emergency_user
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_NAME=emergency_system
      - JWT_SECRET=${JWT_SECRET}
      - TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}
      - TELEGRAM_CHAT_ID=${TELEGRAM_CHAT_ID}
    depends_on:
      - mysql
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs
    restart: unless-stopped

  yolo:
    build: ./Real-Time-Smoke-Fire-Detection-YOLO11
    environment:
      - API_BASE_URL=http://backend:5000/api
    depends_on:
      - backend
    volumes:
      - ./uploads:/app/uploads
      - /dev/video0:/dev/video0  # Camera access
    devices:
      - /dev/video0
    restart: unless-stopped

  mysql:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD}
      - MYSQL_DATABASE=emergency_system
      - MYSQL_USER=emergency_user
      - MYSQL_PASSWORD=${DB_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
      - ./database/complete_emergency_setup.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "3306:3306"
    restart: unless-stopped

  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
    restart: unless-stopped

volumes:
  mysql_data:

networks:
  default:
    driver: bridge
```

### 3. Environment Variables

```bash
# .env
MYSQL_ROOT_PASSWORD=secure_root_password
DB_PASSWORD=secure_db_password
JWT_SECRET=your_64_character_jwt_secret_here
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
```

### 4. Deploy with Docker Compose

```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f

# Scale services
docker-compose up -d --scale backend=3

# Update services
docker-compose pull
docker-compose up -d
```

## ☁️ Cloud Deployment

### AWS Deployment

#### 1. EC2 Instance Setup

```bash
# Launch EC2 instance (t3.large recommended)
# Amazon Linux 2 AMI
# Configure security groups:
# - SSH (22) from your IP
# - HTTP (80) from anywhere
# - HTTPS (443) from anywhere
# - Custom TCP (5000) from VPC only

# Connect to instance
ssh -i your-key.pem ec2-user@your-ec2-ip

# Install Docker
sudo yum update -y
sudo yum install -y docker
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -a -G docker ec2-user

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### 2. RDS Database Setup

```bash
# Create RDS MySQL instance
# Engine: MySQL 8.0
# Instance class: db.t3.micro (for testing)
# Storage: 20 GB SSD
# VPC: Same as EC2
# Security group: Allow 3306 from EC2 security group

# Update docker-compose.yml to use RDS endpoint
environment:
  - DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
```

#### 3. S3 for File Storage

```bash
# Create S3 bucket for uploads
aws s3 mb s3://your-emergency-uploads

# Configure IAM role for EC2 with S3 access
# Update backend to use S3 for file uploads
```

### Google Cloud Deployment

#### 1. Compute Engine Setup

```bash
# Create VM instance
gcloud compute instances create emergency-system \
    --zone=us-central1-a \
    --machine-type=e2-standard-2 \
    --image-family=ubuntu-2004-lts \
    --image-project=ubuntu-os-cloud \
    --boot-disk-size=50GB \
    --tags=http-server,https-server

# Connect to instance
gcloud compute ssh emergency-system
```

#### 2. Cloud SQL Setup

```bash
# Create Cloud SQL instance
gcloud sql instances create emergency-db \
    --database-version=MYSQL_8_0 \
    --tier=db-f1-micro \
    --region=us-central1

# Create database and user
gcloud sql databases create emergency_system --instance=emergency-db
gcloud sql users create emergency_user --instance=emergency-db --password=secure_password
```

### Azure Deployment

#### 1. App Service Setup

```bash
# Create resource group
az group create --name EmergencySystemRG --location "East US"

# Create app service plan
az appservice plan create --name EmergencySystemPlan --resource-group EmergencySystemRG --sku B1 --is-linux

# Create web app
az webapp create --resource-group EmergencySystemRG --plan EmergencySystemPlan --name emergency-detection-system --runtime "NODE|18-lts"
```

#### 2. Azure Database for MySQL

```bash
# Create MySQL server
az mysql server create --resource-group EmergencySystemRG --name emergency-mysql-server --admin-user emergency_admin --admin-password SecurePassword123! --sku-name B_Gen5_1

# Create database
az mysql db create --resource-group EmergencySystemRG --server-name emergency-mysql-server --name emergency_system
```

## 🔒 Security Hardening

### 1. Server Security

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Configure firewall
sudo ufw enable
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443

# Disable root login
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo systemctl restart ssh

# Install fail2ban
sudo apt install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 2. Application Security

```bash
# Environment variable encryption
# Use tools like sops or sealed-secrets for k8s

# API rate limiting (already configured in Nginx)

# Input validation and sanitization
# Implemented in backend middleware

# SQL injection protection
# Using parameterized queries

# XSS protection
# Content Security Policy headers
```

### 3. Database Security

```sql
-- Remove default users
DELETE FROM mysql.user WHERE User='';
DELETE FROM mysql.user WHERE User='root' AND Host NOT IN ('localhost', '127.0.0.1', '::1');

-- Set strong passwords
ALTER USER 'root'@'localhost' IDENTIFIED BY 'StrongRootPassword123!';

-- Disable remote root access
UPDATE mysql.user SET Host='localhost' WHERE User='root';

-- Flush privileges
FLUSH PRIVILEGES;
```

## 📊 Monitoring & Logging

### 1. PM2 Monitoring

```bash
# Install PM2 monitoring
pm2 install pm2-server-monit

# View monitoring dashboard
pm2 monit

# Setup log rotation
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
```

### 2. System Monitoring

```bash
# Install monitoring tools
sudo apt install htop iotop nethogs

# Install Prometheus Node Exporter
wget https://github.com/prometheus/node_exporter/releases/latest/download/node_exporter-linux-amd64.tar.gz
tar xvfz node_exporter-linux-amd64.tar.gz
sudo mv node_exporter /usr/local/bin/
sudo useradd -rs /bin/false node_exporter

# Create systemd service
sudo nano /etc/systemd/system/node_exporter.service
```

**Node Exporter Service:**
```ini
[Unit]
Description=Node Exporter
After=network.target

[Service]
User=node_exporter
Group=node_exporter
Type=simple
ExecStart=/usr/local/bin/node_exporter

[Install]
WantedBy=multi-user.target
```

### 3. Application Logging

```javascript
// backend/utils/logger.js
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'emergency-system' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

module.exports = logger;
```

### 4. Log Aggregation

```bash
# Install ELK Stack (optional)
# Elasticsearch, Logstash, Kibana for log analysis

# Or use cloud services:
# - AWS CloudWatch
# - Google Cloud Logging
# - Azure Monitor
```

## 💾 Backup Strategy

### 1. Database Backup

```bash
# Create backup script
nano /home/emergency/scripts/backup-db.sh
```

**Database Backup Script:**
```bash
#!/bin/bash

BACKUP_DIR="/home/emergency/backups"
DB_NAME="emergency_system"
DB_USER="emergency_user"
DB_PASS="your_password"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Create database backup
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME > $BACKUP_DIR/db_backup_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/db_backup_$DATE.sql

# Remove backups older than 30 days
find $BACKUP_DIR -name "db_backup_*.sql.gz" -mtime +30 -delete

echo "Database backup completed: db_backup_$DATE.sql.gz"
```

### 2. Application Backup

```bash
# Create application backup script
nano /home/emergency/scripts/backup-app.sh
```

**Application Backup Script:**
```bash
#!/bin/bash

BACKUP_DIR="/home/emergency/backups"
APP_DIR="/home/emergency/app"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup uploads directory
tar -czf $BACKUP_DIR/uploads_backup_$DATE.tar.gz -C $APP_DIR uploads/

# Backup configuration files
tar -czf $BACKUP_DIR/config_backup_$DATE.tar.gz -C $APP_DIR backend/.env ecosystem.config.js

# Remove old backups
find $BACKUP_DIR -name "*_backup_*.tar.gz" -mtime +7 -delete

echo "Application backup completed"
```

### 3. Automated Backup with Cron

```bash
# Edit crontab
crontab -e

# Add backup schedules
# Database backup every 6 hours
0 */6 * * * /home/emergency/scripts/backup-db.sh

# Application backup daily at 2 AM
0 2 * * * /home/emergency/scripts/backup-app.sh

# Weekly full system backup
0 3 * * 0 /home/emergency/scripts/backup-full.sh
```

## ⚡ Performance Optimization

### 1. Database Optimization

```sql
-- Add indexes for better query performance
CREATE INDEX idx_emergencies_status_created ON active_emergencies(status, created_at);
CREATE INDEX idx_emergencies_type_location ON active_emergencies(type, location);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_patrols_assigned_scheduled ON patrols(assigned_to, scheduled_start);

-- Configure MySQL for performance
-- /etc/mysql/mysql.conf.d/mysqld.cnf
[mysqld]
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
innodb_flush_log_at_trx_commit = 2
query_cache_type = 1
query_cache_size = 64M
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2
```

### 2. Application Optimization

```javascript
// Backend performance optimizations
// Enable compression
app.use(compression());

// Cache static assets
app.use(express.static('public', {
  maxAge: '1y',
  etag: false
}));

// Connection pooling
const pool = mysql.createPool({
  connectionLimit: 10,
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  acquireTimeout: 60000,
  timeout: 60000
});

// Redis caching (optional)
const redis = require('redis');
const client = redis.createClient();

// Cache frequently accessed data
const cacheMiddleware = (duration) => {
  return async (req, res, next) => {
    const key = req.originalUrl;
    const cached = await client.get(key);
    
    if (cached) {
      return res.json(JSON.parse(cached));
    }
    
    res.originalSend = res.send;
    res.send = (data) => {
      client.setex(key, duration, data);
      res.originalSend(data);
    };
    
    next();
  };
};
```

### 3. Frontend Optimization

```bash
# Build optimizations
npm run build

# Analyze bundle size
npm install -g webpack-bundle-analyzer
npx webpack-bundle-analyzer build/static/js/*.js

# Enable service worker for caching
# Already included in Create React App
```

### 4. YOLO Optimization

```python
# config.py optimizations
# Adjust based on hardware capabilities

# For high-end systems
DETECTION_CONFIG = {
    'confidence_threshold': 0.7,
    'iou_threshold': 0.5,
    'max_detections': 100,
    'input_size': 640,
    'use_gpu': True,
    'gpu_memory_fraction': 0.8,
    'thread_count': 8,
    'batch_size': 4
}

# For low-end systems
DETECTION_CONFIG = {
    'confidence_threshold': 0.8,
    'iou_threshold': 0.6,
    'max_detections': 50,
    'input_size': 416,
    'use_gpu': False,
    'thread_count': 2,
    'batch_size': 1
}
```

## 🔧 Maintenance

### 1. Regular Maintenance Tasks

```bash
# Weekly maintenance script
nano /home/emergency/scripts/weekly-maintenance.sh
```

**Maintenance Script:**
```bash
#!/bin/bash

echo "Starting weekly maintenance..."

# Update system packages
sudo apt update && sudo apt upgrade -y

# Restart PM2 processes
pm2 restart all

# Clean up old logs
find /home/emergency/app/logs -name "*.log" -mtime +30 -delete

# Clean up old uploads (if needed)
find /home/emergency/app/uploads/temp -mtime +7 -delete

# Database maintenance
mysql -u emergency_user -p emergency_system -e "OPTIMIZE TABLE active_emergencies, users, patrols;"

# Clear PM2 logs
pm2 flush

# Restart Nginx
sudo systemctl restart nginx

echo "Weekly maintenance completed"
```

### 2. Health Checks

```bash
# Create health check script
nano /home/emergency/scripts/health-check.sh
```

**Health Check Script:**
```bash
#!/bin/bash

# Check if services are running
pm2 status | grep -q "online" || echo "PM2 processes not running"

# Check database connection
mysql -u emergency_user -p emergency_system -e "SELECT 1" > /dev/null 2>&1 || echo "Database connection failed"

# Check Nginx status
sudo systemctl is-active nginx > /dev/null 2>&1 || echo "Nginx not running"

# Check disk space
df -h | awk '$5 > 80 {print "Warning: "$1" is "$5" full"}'

# Check memory usage
free -m | awk 'NR==2{printf "Memory usage: %s/%sMB (%.2f%%)\n", $3,$2,$3*100/$2 }'

# Check API health
curl -f http://localhost:5000/api/health > /dev/null 2>&1 || echo "API health check failed"
```

### 3. Update Procedures

```bash
# Create update script
nano /home/emergency/scripts/update-app.sh
```

**Update Script:**
```bash
#!/bin/bash

echo "Starting application update..."

# Backup current version
cp -r /home/emergency/app /home/emergency/backups/app_$(date +%Y%m%d_%H%M%S)

# Pull latest code
cd /home/emergency/app
git pull origin main

# Update dependencies
npm ci --only=production
cd backend && npm ci --only=production && cd ..

# Rebuild frontend
npm run build

# Update Python dependencies
cd Real-Time-Smoke-Fire-Detection-YOLO11
source venv/bin/activate
pip install -r requirements.txt
deactivate
cd ..

# Run database migrations (if any)
cd backend
node scripts/migrate.js
cd ..

# Restart services
pm2 restart all

# Reload Nginx
sudo nginx -s reload

echo "Application update completed"
```

## 🚨 Troubleshooting

### Common Production Issues

#### 1. High Memory Usage
```bash
# Check memory usage
free -h
ps aux --sort=-%mem | head

# Restart PM2 with memory limits
pm2 delete all
pm2 start ecosystem.config.js
```

#### 2. Database Connection Issues
```bash
# Check MySQL status
sudo systemctl status mysql

# Check connections
mysql -u root -p -e "SHOW PROCESSLIST;"

# Restart MySQL
sudo systemctl restart mysql
```

#### 3. SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew certificates
sudo certbot renew

# Test configuration
sudo nginx -t
```

#### 4. YOLO Detection Issues
```bash
# Check GPU usage
nvidia-smi

# Check camera access
ls -la /dev/video*

# Restart detection service
pm2 restart yolo-detection
```

---

Dokumentasi deployment ini memberikan panduan lengkap untuk men-deploy sistem Emergency Detection dalam environment production. Ikuti langkah-langkah sesuai kebutuhan infrastruktur Anda. 🚀
