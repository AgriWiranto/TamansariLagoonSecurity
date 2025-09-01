import { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  // Check if user is logged in on app start
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      try {
        const userObj = JSON.parse(savedUser);
        setUser(userObj);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Invalid saved user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const addNotification = (message, type = 'info') => {
    setNotifications(prev => [{
      id: Date.now(),
      message,
      type,
      timestamp: new Date().toLocaleString()
    }, ...prev]);
  };

  const clearNotification = (id) => {
    setNotifications(prev => prev.filter(note => note.id !== id));
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await authAPI.login(credentials);
      const { token, user: userData } = response.data;
      
      // Save to localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Update state
      setUser(userData);
      setIsAuthenticated(true);
      
      addNotification('Login successful!', 'success');
      return { success: true, user: userData };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Login failed';
      addNotification(errorMessage, 'error');
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await authAPI.register(userData);
      addNotification('Registration successful! Please login with your credentials.', 'success');
      return { success: true, user: response.data.user };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Registration failed';
      addNotification(errorMessage, 'error');
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage and state
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
      setNotifications([]);
      setLoading(false);
      addNotification('Logged out successfully', 'info');
    }
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user,
      username: user?.username || '',
      loading,
      login, 
      register,
      logout,
      notifications,
      addNotification,
      clearNotification,
      // Additional function for updating username from Settings
      updateUsername: (newUsername) => {
        if (newUsername && user) {
          const updatedUser = { ...user, username: newUsername };
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
      }
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
