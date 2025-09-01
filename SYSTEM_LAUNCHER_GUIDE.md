# 🚀 Security System Launcher Scripts

Skrip-skrip ini dibuat untuk menjalankan seluruh sistem keamanan (Frontend + Backend + Fire Detection) secara bersamaan.

## 📁 File Skrip yang Tersedia

### 1. `start-full-system.bat` (Windows Batch - Lengkap)
**Fitur:**
- ✅ Mengecek prasyarat (Node.js, Python)
- ✅ Menginstall semua dependencies otomatis
- ✅ Menjalankan ketiga service dengan terminal terpisah
- ✅ Memberikan informasi status dan access points
- ✅ Error handling yang baik

**Cara Menggunakan:**
```batch
# Double-click file atau jalankan dari command prompt
start-full-system.bat
```

### 2. `start-full-system.ps1` (PowerShell - Lengkap)
**Fitur:**
- ✅ Versi PowerShell dengan fitur lebih modern
- ✅ Parameter opsional untuk skip dependencies
- ✅ Verbose logging
- ✅ Better error handling dan colored output

**Cara Menggunakan:**
```powershell
# Jalankan langsung
.\start-full-system.ps1

# Skip instalasi dependencies
.\start-full-system.ps1 -SkipDependencies

# Dengan verbose output
.\start-full-system.ps1 -Verbose
```

### 3. `quick-start.bat` (Windows Batch - Cepat)
**Fitur:**
- ⚡ Startup cepat tanpa instalasi dependencies
- ⚡ Langsung menjalankan ketiga service
- ⚡ Cocok jika dependencies sudah terinstall

**Cara Menggunakan:**
```batch
# Double-click atau jalankan dari command prompt
quick-start.bat
```

## 🏗️ Komponen Sistem

| Komponen | Port | Deskripsi |
|----------|------|-----------|
| **React Frontend** | 3000 | Dashboard utama untuk monitoring |
| **Node.js Backend** | 5000 | API server untuk data dan autentikasi |
| **Python Fire Detection** | 5001 | Real-time fire detection streaming |

## 📋 Prasyarat

Pastikan sistem Anda memiliki:

1. **Node.js** (v14 atau lebih baru)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **Python** (v3.7 atau lebih baru)
   - Download: https://python.org/
   - Verify: `python --version`

3. **MySQL Server**
   - Pastikan service MySQL berjalan
   - Database `admin_dashboard` sudah dibuat

## 🚀 Urutan Startup

1. **Backend Server** (Port 5000) - Dimulai pertama
2. **Fire Detection Server** (Port 5001) - Dimulai kedua dengan delay 3 detik
3. **Frontend** (Port 3000) - Dimulai terakhir dengan delay 5 detik

## 🌐 Access Points

Setelah semua service berjalan, akses aplikasi melalui:

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Fire Detection Stream**: http://localhost:5001

## 🛠️ Troubleshooting

### Port Sudah Digunakan
Jika ada error port sudah digunakan:
```bash
# Cek process yang menggunakan port
netstat -ano | findstr :3000
netstat -ano | findstr :5000
netstat -ano | findstr :5001

# Kill process berdasarkan PID
taskkill /PID <PID_NUMBER> /F
```

### Dependencies Gagal Install
Jika instalasi dependencies gagal:
```bash
# Manual install frontend
npm install

# Manual install backend
cd backend
npm install

# Manual install Python requirements
cd Real-Time-Smoke-Fire-Detection-YOLO11
pip install -r requirements.txt
```

### Service Tidak Berjalan
1. Cek terminal windows yang terbuka
2. Lihat error messages di setiap terminal
3. Pastikan semua prasyarat sudah terpenuhi

## 🔧 Kustomisasi

### Mengubah Port
Edit file konfigurasi di masing-masing komponen:
- Frontend: `package.json` atau environment variables
- Backend: `server.js` atau `config/` files
- Python: `streaming_server.py`

### Menambahkan Environment Variables
Buat file `.env` di root directory dan backend directory untuk konfigurasi khusus.

## 📝 Log Files

Setiap service akan membuat log di terminal window masing-masing. Untuk production, pertimbangkan untuk:
- Redirect output ke file log
- Menggunakan process manager seperti PM2 untuk Node.js
- Menggunakan systemd atau Windows Service untuk auto-start

## ⚠️ Catatan Penting

1. **Urutan Shutdown**: Tutup semua terminal windows atau tekan Ctrl+C di setiap terminal
2. **Development Mode**: Skrip ini dirancang untuk development, bukan production
3. **Firewall**: Pastikan firewall mengizinkan akses ke port 3000, 5000, dan 5001
4. **Antivirus**: Beberapa antivirus mungkin memblokir Python scripts, add exception jika perlu

## 🎯 Rekomendasi Penggunaan

- **First Time Setup**: Gunakan `start-full-system.bat` atau `start-full-system.ps1`
- **Daily Development**: Gunakan `quick-start.bat` setelah dependencies terinstall
- **Debugging**: Gunakan PowerShell version dengan `-Verbose` flag
