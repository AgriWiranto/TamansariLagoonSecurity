import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import "./LoginPage.css";

const LoginPage = () => {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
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
    first_name: '',
    last_name: '',
    phone: '',
    role: 'user'
  });
  
  // State untuk loading dan error
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect jika sudah login
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const container = document.getElementById('container');
    const registerBtn = document.getElementById('register');
    const loginBtn = document.getElementById('login');

    // Define handlers so they can be removed later
    const handleRegister = () => {
      container.classList.add("active");
      setError(''); // Clear error when switching forms
    };
    const handleLogin = () => {
      container.classList.remove("active");
      setError(''); // Clear error when switching forms
    };

    if (registerBtn && loginBtn) {
      registerBtn.addEventListener('click', handleRegister);
      loginBtn.addEventListener('click', handleLogin);

      // Cleanup event listener waktu komponen unmount
      return () => {
        registerBtn.removeEventListener('click', handleRegister);
        loginBtn.removeEventListener('click', handleLogin);
      };
    }
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await login(loginForm);
      if (result.success) {
        navigate('/');
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (error) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await register(registerForm);
      if (result.success) {
        setError('');
        // Switch to login form after successful registration
        document.getElementById('container').classList.remove("active");
        // Reset register form
        setRegisterForm({
          username: '',
          email: '',
          password: '',
          first_name: '',
          last_name: '',
          phone: '',
          role: 'user'
        });
      } else {
        setError(result.error || 'Registration failed');
      }
    } catch (error) {
      setError('Registration failed. Please try again.');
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

  return (
    <div className="body-login">
      <div className="container" id="container">
        <div className="form-container sign-up">
          <form onSubmit={handleRegisterSubmit}>
            <h1>Create Account</h1>
            <div className="social-icons">
              <a href="#" className="icon"><i className="fab fa-google-plus-g"></i></a>
              <a href="#" className="icon"><i className="fab fa-facebook-f"></i></a>
              <a href="#" className="icon"><i className="fab fa-github"></i></a>
              <a href="#" className="icon"><i className="fab fa-linkedin-in"></i></a>
            </div>
            <span>or use your email for registration</span>
            {error && <div className="error-message" style={{color: 'red', marginBottom: '10px'}}>{error}</div>}
            <input 
              type="text" 
              name="first_name"
              placeholder="First Name" 
              value={registerForm.first_name}
              onChange={handleRegisterChange}
              required
            />
            <input 
              type="text" 
              name="last_name"
              placeholder="Last Name" 
              value={registerForm.last_name}
              onChange={handleRegisterChange}
              required
            />
            <input 
              type="text" 
              name="username"
              placeholder="Username" 
              value={registerForm.username}
              onChange={handleRegisterChange}
              required
            />
            <input 
              type="email" 
              name="email"
              placeholder="Email" 
              value={registerForm.email}
              onChange={handleRegisterChange}
              required
            />
            <input 
              type="password" 
              name="password"
              placeholder="Password (min 6 characters)" 
              value={registerForm.password}
              onChange={handleRegisterChange}
              required
              minLength="6"
            />
            <input 
              type="tel" 
              name="phone"
              placeholder="Phone (optional)" 
              value={registerForm.phone}
              onChange={handleRegisterChange}
            />
            <select 
              name="role"
              value={registerForm.role}
              onChange={handleRegisterChange}
              style={{padding: '10px', margin: '5px 0', border: '1px solid #ddd', borderRadius: '4px'}}
            >
              <option value="user">User</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" disabled={isLoading}>
              {isLoading ? 'Signing Up...' : 'Sign Up'}
            </button>
          </form>
        </div>

        <div className="form-container sign-in">
          <form onSubmit={handleLoginSubmit}>
            <h1>Sign In</h1>
            <div className="social-icons">
              <a href="#" className="icon"><i className="fab fa-google-plus-g"></i></a>
              <a href="#" className="icon"><i className="fab fa-facebook-f"></i></a>
              <a href="#" className="icon"><i className="fab fa-github"></i></a>
              <a href="#" className="icon"><i className="fab fa-linkedin-in"></i></a>
            </div>
            <span>or use your email/username and password</span>
            {error && <div className="error-message" style={{color: 'red', marginBottom: '10px'}}>{error}</div>}
            <input 
              type="text" 
              name="username"
              placeholder="Username or Email" 
              value={loginForm.username}
              onChange={handleLoginChange}
              required
            />
            <input 
              type="password" 
              name="password"
              placeholder="Password" 
              value={loginForm.password}
              onChange={handleLoginChange}
              required
            />
            <button
              type="button"
              className="link-button"
              // Add your onClick handler here if needed
            >
              Forget Your Password?
            </button>
            <button type="submit" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>

        <div className="toggle-container">
          <div className="toggle">
            <div className="toggle-panel toggle-left">
              <h1>Welcome Back!</h1>
              <p>Enter your personal details to use all of site features</p>
              <button className="hidden" id="login">Sign In</button>
            </div>
            <div className="toggle-panel toggle-right">
              <h1>Hello, Friend!</h1>
              <p>Register with your personal details to use all of site features</p>
              <button className="hidden" id="register">Sign Up</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
