# 🚀 Security System Launcher

Skrip otomatis untuk menjalankan sistem keamanan lengkap dengan sekali klik.

## 🎯 Pilihan Skrip

| Skrip | Deskripsi | Kapan Digunakan |
|-------|-----------|-----------------|
| `start-full-system.bat` | Lengkap dengan instalasi dependencies | Setup pertama kali |
| `start-full-system.ps1` | PowerShell version dengan opsi advanced | Setup dengan kontrol lebih |
| `quick-start.bat` | Startup cepat tanpa instalasi | Development harian |
| `quick-start.ps1` | PowerShell quick start | Development dengan PowerShell |

## ⚡ Quick Start

### Pertama Kali (Lengkap)
```batch
# Double-click atau jalankan:
start-full-system.bat
```

### Development Harian (Cepat)
```batch
# Double-click atau jalankan:
quick-start.bat
```

## 🌐 Akses Aplikasi

Setelah semua service berjalan:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000  
- **Fire Detection**: http://localhost:5001

## 📋 Prasyarat

- Node.js (v14+)
- Python (v3.7+)
- MySQL Server

## 🛑 Cara Menghentikan

Tutup semua terminal windows atau tekan `Ctrl+C` di setiap terminal yang terbuka.

---
Untuk panduan lengkap, lihat [SYSTEM_LAUNCHER_GUIDE.md](SYSTEM_LAUNCHER_GUIDE.md)
