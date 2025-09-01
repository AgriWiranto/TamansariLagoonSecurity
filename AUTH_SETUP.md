# Authentication Setup Guide

## Update Terbaru - Modern UI Login & Logout

### 🎨 Tampilan Login Baru (`src/auth/ModernLoginPage.jsx`)
- ✅ UI modern dengan gradient background
- ✅ Animated floating shapes
- ✅ Responsive design untuk mobile
- ✅ Smooth animations dan transitions
- ✅ Toggle antara login dan register
- ✅ Social login buttons (Google, Facebook, GitHub)
- ✅ Form validation dengan visual feedback
- ✅ Loading states dengan spinner
- ✅ Error dan success messages yang menarik
- ✅ Dark mode support

### 🚪 Tampilan Logout Baru (`src/auth/ModernLogoutPage.jsx`)
- ✅ Konfirmasi logout dengan user info
- ✅ Role badge untuk menampilkan level user
- ✅ Animated background dan card
- ✅ Responsive design
- ✅ Security note untuk user assurance

### 🔧 Dependencies Tambahan
- Font Awesome 6.0.0 untuk icons
- Google Fonts (Inter) untuk typography
- CSS animations dan transitions

## Perubahan yang Telah Dilakukan

### 1. Login Page (`src/auth/LoginPage.jsx`)
- ✅ Menambahkan form validation
- ✅ Integrasi dengan API backend
- ✅ Menambahkan state management untuk login/register
- ✅ Error handling yang proper
- ✅ Loading states

### 2. Logout Form (`src/auth/LogoutForm.jsx`)
- ✅ Integrasi dengan AuthContext
- ✅ Improved UI/UX
- ✅ Proper navigation handling
- ✅ Loading states

### 3. Auth Context (`src/context/AuthContext.js`)
- ✅ Proper error handling
- ✅ Loading states
- ✅ Token management
- ✅ User session persistence

### 4. App.js
- ✅ Protected routes
- ✅ Proper authentication flow
- ✅ Loading states

## Cara Menjalankan

### 1. Setup Database
```sql
-- Buat database
CREATE DATABASE admin_dashboard;

-- Import schema
mysql -u root -p admin_dashboard < database/admin_dashboard_schema.sql
```

### 2. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend (di root directory)
npm install
```

### 3. Setup Environment Variables
Pastikan file `.env` sudah ada di:
- `backend/.env` (untuk backend)
- `.env` (untuk frontend)

### 4. Buat Test Users
```bash
cd backend
node create-test-user.js
```

### 5. Start Applications
```bash
# Cara mudah (Windows):
start-dev.bat

# Atau manual:
# Backend (di terminal 1)
cd backend
npm start

# Frontend (di terminal 2)
npm start
```

### 6. Demo Page
Kunjungi `http://localhost:3000/auth-demo` untuk melihat demo fitur authentication.

## Test Accounts

Setelah menjalankan `create-test-user.js`, Anda dapat login dengan:

**Admin Account:**
- Username: `admin`
- Email: `admin@example.com`
- Password: `admin123`
- Role: `admin`

**User Account:**
- Username: `user`
- Email: `user@example.com`
- Password: `user123`
- Role: `user`

## Fitur Authentication

### Login
- ✅ Login dengan username atau email
- ✅ Password validation
- ✅ Error handling
- ✅ Token-based authentication
- ✅ Auto-redirect setelah login

### Register
- ✅ Form validation
- ✅ Username uniqueness check
- ✅ Email format validation
- ✅ Password strength requirement (min 6 chars)
- ✅ Role selection
- ✅ Auto-switch ke login setelah register

### Logout
- ✅ Secure logout
- ✅ Token cleanup
- ✅ Redirect ke login page
- ✅ Confirmation dialog

### Protected Routes
- ✅ Semua routes dilindungi authentication
- ✅ Auto-redirect ke login jika tidak authenticated
- ✅ Persistent login (localStorage)

## Database Schema

Database menggunakan tabel `users` dengan kolom:
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email
- `password_hash` - Hashed password
- `first_name` - User's first name
- `last_name` - User's last name
- `role` - User role (admin/manager/user)
- `phone` - Phone number
- `is_active` - Active status
- `created_at` - Creation timestamp
- `updated_at` - Update timestamp

## Troubleshooting

### Database Connection Error
1. Pastikan MySQL server berjalan
2. Check database credentials di `backend/.env`
3. Pastikan database `admin_dashboard` sudah dibuat

### Frontend Cannot Connect to Backend
1. Pastikan backend server berjalan di port 5000
2. Check `REACT_APP_API_URL` di `.env`
3. Check CORS configuration di backend

### Token Expired
- Token akan expire setelah 24 jam
- User akan otomatis di-redirect ke login page
- Refresh page untuk clear session

## Security Features

- ✅ Password hashing dengan bcryptjs
- ✅ JWT token authentication
- ✅ Protected routes
- ✅ CORS configuration
- ✅ Input validation
- ✅ XSS protection
- ✅ Rate limiting

## Screenshot Tampilan

### 🎨 Login Page Baru
- Modern gradient background dengan animated shapes
- Toggle smooth antara login dan register
- Form validation dengan visual feedback
- Responsive design untuk semua device
- Social login buttons (Google, Facebook, GitHub)
- Loading states dengan spinner animations

### 🚪 Logout Page Baru  
- Konfirmasi logout dengan user information
- Role badge untuk menampilkan level akses
- Animated background yang konsisten
- Security assurance message

### 📊 Demo Page
- User information card dengan avatar
- Feature checklist yang comprehensive
- Real-time notifications display
- Session statistics
- Responsive grid layout
