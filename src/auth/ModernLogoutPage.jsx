import React, { useState } from "react";
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './global-auth.css';
import './ModernLogoutPage.css';

const ModernLogoutPage = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <div className="modern-logout-container">
      <div className="modern-logout-background">
        <div className="shape"></div>
        <div className="shape"></div>
        <div className="shape"></div>
      </div>
      
      <div className="modern-logout-card">
        <div className="logout-header">
          <div className="logout-icon">
            <i className="fas fa-sign-out-alt"></i>
          </div>
          <h2>Konfirmasi Logout</h2>
        </div>

        <div className="logout-body">
          <div className="user-info">
            <div className="user-avatar">
              <i className="fas fa-user-circle"></i>
            </div>
            <div className="user-details">
              <h3>{user?.first_name} {user?.last_name}</h3>
              <p className="user-email">{user?.email}</p>
              <p className="user-role">
                <span className={`role-badge ${user?.role}`}>
                  {user?.role === 'admin' ? 'Administrator' : 
                   user?.role === 'manager' ? 'Manager' : 'User'}
                </span>
              </p>
            </div>
          </div>

          <div className="logout-message">
            <p>Apakah Anda yakin ingin keluar dari aplikasi?</p>
            <p className="logout-note">Anda akan diarahkan ke halaman login.</p>
          </div>

          <div className="logout-actions">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isLoading}
              className="btn btn-cancel"
            >
              <i className="fas fa-times"></i>
              Batal
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoading}
              className="btn btn-logout"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Keluar...
                </>
              ) : (
                <>
                  <i className="fas fa-sign-out-alt"></i>
                  Keluar
                </>
              )}
            </button>
          </div>
        </div>

        <div className="logout-footer">
          <p className="security-note">
            <i className="fas fa-shield-alt"></i>
            Sesi Anda akan berakhir dengan aman
          </p>
        </div>
      </div>
    </div>
  );
};

export default ModernLogoutPage;
