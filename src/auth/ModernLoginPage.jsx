import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './global-auth.css';
import './ModernLoginPage.css';

const ModernLoginPage = () => {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isLoginMode, setIsLoginMode] = useState(true);
  
  // State untuk login form
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: ''
  });
  
  // State untuk register form
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: 'user'
  });
  
  // State untuk loading dan error
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Redirect jika sudah login
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await login(loginForm);
      if (result.success) {
        setSuccess('Login berhasil! Mengalihkan...');
        setTimeout(() => navigate('/'), 1500);
      } else {
        setError(result.error || 'Login gagal');
      }
    } catch (error) {
      setError('Login gagal. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    // Validasi password
    if (registerForm.password !== registerForm.confirmPassword) {
      setError('Password tidak cocok');
      setIsLoading(false);
      return;
    }

    try {
      const result = await register(registerForm);
      if (result.success) {
        setSuccess('Registrasi berhasil! Silakan login.');
        setIsLoginMode(true);
        setRegisterForm({
          username: '',
          email: '',
          password: '',
          confirmPassword: '',
          first_name: '',
          last_name: '',
          phone: '',
          role: 'user'
        });
      } else {
        setError(result.error || 'Registrasi gagal');
      }
    } catch (error) {
      setError('Registrasi gagal. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginChange = (e) => {
    setLoginForm({
      ...loginForm,
      [e.target.name]: e.target.value
    });
  };

  const handleRegisterChange = (e) => {
    setRegisterForm({
      ...registerForm,
      [e.target.name]: e.target.value
    });
  };

  const switchMode = () => {
    setIsLoginMode(!isLoginMode);
    setError('');
    setSuccess('');
  };

  return (
    <div className="modern-login-container">
      <div className="modern-login-background">
        <div className="shape"></div>
        <div className="shape"></div>
        <div className="shape"></div>
      </div>
      
      <div className="modern-login-card">
        <div className="card-header">
          <div className="logo">
            <div className="logo-icon">
              <i className="fas fa-shield-alt"></i>
            </div>
            <h1>Admin Dashboard</h1>
          </div>
        </div>

        <div className="card-body">
          {/* Toggle Buttons */}
          <div className="mode-toggle">
            <button 
              className={`toggle-btn ${isLoginMode ? 'active' : ''}`}
              onClick={() => setIsLoginMode(true)}
            >
              <i className="fas fa-sign-in-alt"></i>
              Login
            </button>
            <button 
              className={`toggle-btn ${!isLoginMode ? 'active' : ''}`}
              onClick={() => setIsLoginMode(false)}
            >
              <i className="fas fa-user-plus"></i>
              Register
            </button>
          </div>

          {/* Messages */}
          {error && (
            <div className="message error-message">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}
          {success && (
            <div className="message success-message">
              <i className="fas fa-check-circle"></i>
              {success}
            </div>
          )}

          {/* Login Form */}
          {isLoginMode ? (
            <form onSubmit={handleLoginSubmit} className="auth-form">
              <div className="form-group">
                <div className="input-group">
                  <i className="fas fa-user input-icon"></i>
                  <input
                    type="text"
                    name="username"
                    placeholder="Username atau Email"
                    value={loginForm.username}
                    onChange={handleLoginChange}
                    required
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="input-group">
                  <i className="fas fa-lock input-icon"></i>
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={loginForm.password}
                    onChange={handleLoginChange}
                    required
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-options">
                <label className="remember-me">
                  <input type="checkbox" />
                  <span className="checkmark"></span>
                  Ingat saya
                </label>
                <button type="button" className="forgot-password" onClick={() => console.log('Forgot password clicked')}>Lupa password?</button>
              </div>

              <button type="submit" disabled={isLoading} className="submit-btn">
                {isLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Masuk...
                  </>
                ) : (
                  <>
                    <i className="fas fa-sign-in-alt"></i>
                    Masuk
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="auth-form">
              <div className="form-row">
                <div className="form-group">
                  <div className="input-group">
                    <i className="fas fa-user input-icon"></i>
                    <input
                      type="text"
                      name="first_name"
                      placeholder="Nama Depan"
                      value={registerForm.first_name}
                      onChange={handleRegisterChange}
                      required
                      className="form-input"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <i className="fas fa-user input-icon"></i>
                    <input
                      type="text"
                      name="last_name"
                      placeholder="Nama Belakang"
                      value={registerForm.last_name}
                      onChange={handleRegisterChange}
                      required
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <div className="input-group">
                  <i className="fas fa-at input-icon"></i>
                  <input
                    type="text"
                    name="username"
                    placeholder="Username"
                    value={registerForm.username}
                    onChange={handleRegisterChange}
                    required
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="input-group">
                  <i className="fas fa-envelope input-icon"></i>
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={registerForm.email}
                    onChange={handleRegisterChange}
                    required
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="input-group">
                  <i className="fas fa-phone input-icon"></i>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="No. Telepon (opsional)"
                    value={registerForm.phone}
                    onChange={handleRegisterChange}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <div className="input-group">
                    <i className="fas fa-lock input-icon"></i>
                    <input
                      type="password"
                      name="password"
                      placeholder="Password"
                      value={registerForm.password}
                      onChange={handleRegisterChange}
                      required
                      minLength="6"
                      className="form-input"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <div className="input-group">
                    <i className="fas fa-lock input-icon"></i>
                    <input
                      type="password"
                      name="confirmPassword"
                      placeholder="Konfirmasi Password"
                      value={registerForm.confirmPassword}
                      onChange={handleRegisterChange}
                      required
                      minLength="6"
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <div className="input-group">
                  <i className="fas fa-user-tag input-icon"></i>
                  <select
                    name="role"
                    value={registerForm.role}
                    onChange={handleRegisterChange}
                    className="form-input"
                  >
                    <option value="user">User</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={isLoading} className="submit-btn">
                {isLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Mendaftar...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-plus"></i>
                    Daftar
                  </>
                )}
              </button>
            </form>
          )}

          {/* Social Login */}
          <div className="social-login">
            <div className="divider">
              <span>atau</span>
            </div>
            <div className="social-buttons">
              <button className="social-btn google">
                <i className="fab fa-google"></i>
                Google
              </button>
              <button className="social-btn facebook">
                <i className="fab fa-facebook-f"></i>
                Facebook
              </button>
              <button className="social-btn github">
                <i className="fab fa-github"></i>
                GitHub
              </button>
            </div>
          </div>
        </div>

        <div className="card-footer">
          <p>
            {isLoginMode ? "Belum punya akun?" : "Sudah punya akun?"}{' '}
            <button className="link-btn" onClick={switchMode}>
              {isLoginMode ? "Daftar sekarang" : "Masuk di sini"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ModernLoginPage;
