import React from 'react';
import { useAuth } from '../context/AuthContext';
import './AuthDemo.css';

const AuthDemo = () => {
  const { user, notifications, clearNotification } = useAuth();

  return (
    <div className="auth-demo">
      <div className="demo-header">
        <h1>🎉 Authentication Demo</h1>
        <p>Selamat datang di sistem authentication yang telah terintegrasi dengan database!</p>
      </div>

      <div className="demo-grid">
        {/* User Info Card */}
        <div className="demo-card">
          <div className="card-header">
            <h3><i className="fas fa-user-circle"></i> User Information</h3>
          </div>
          <div className="card-content">
            <div className="user-avatar">
              <i className="fas fa-user-circle"></i>
            </div>
            <div className="user-info">
              <p><strong>Name:</strong> {user?.first_name} {user?.last_name}</p>
              <p><strong>Username:</strong> {user?.username}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p><strong>Role:</strong> 
                <span className={`role-badge ${user?.role}`}>
                  {user?.role === 'admin' ? 'Administrator' : 
                   user?.role === 'manager' ? 'Manager' : 'User'}
                </span>
              </p>
              <p><strong>Phone:</strong> {user?.phone || 'Not provided'}</p>
              <p><strong>Status:</strong> 
                <span className="status-badge active">Active</span>
              </p>
            </div>
          </div>
        </div>

        {/* Features Card */}
        <div className="demo-card">
          <div className="card-header">
            <h3><i className="fas fa-star"></i> Features</h3>
          </div>
          <div className="card-content">
            <div className="features-list">
              <div className="feature-item">
                <i className="fas fa-check-circle"></i>
                <span>Database Integration</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-check-circle"></i>
                <span>JWT Authentication</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-check-circle"></i>
                <span>Protected Routes</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-check-circle"></i>
                <span>Role-based Access</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-check-circle"></i>
                <span>Session Management</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-check-circle"></i>
                <span>Modern UI/UX</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-check-circle"></i>
                <span>Responsive Design</span>
              </div>
              <div className="feature-item">
                <i className="fas fa-check-circle"></i>
                <span>Form Validation</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications Card */}
        <div className="demo-card">
          <div className="card-header">
            <h3><i className="fas fa-bell"></i> Notifications</h3>
          </div>
          <div className="card-content">
            {notifications.length > 0 ? (
              <div className="notifications-list">
                {notifications.map((notification) => (
                  <div key={notification.id} className={`notification-item ${notification.type}`}>
                    <div className="notification-content">
                      <p>{notification.message}</p>
                      <small>{notification.timestamp}</small>
                    </div>
                    <button 
                      onClick={() => clearNotification(notification.id)}
                      className="notification-close"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-notifications">No new notifications</p>
            )}
          </div>
        </div>

        {/* Stats Card */}
        <div className="demo-card">
          <div className="card-header">
            <h3><i className="fas fa-chart-bar"></i> Session Stats</h3>
          </div>
          <div className="card-content">
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-icon">
                  <i className="fas fa-clock"></i>
                </div>
                <div className="stat-info">
                  <p className="stat-value">Active</p>
                  <p className="stat-label">Session Status</p>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon">
                  <i className="fas fa-shield-alt"></i>
                </div>
                <div className="stat-info">
                  <p className="stat-value">JWT</p>
                  <p className="stat-label">Auth Type</p>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon">
                  <i className="fas fa-database"></i>
                </div>
                <div className="stat-info">
                  <p className="stat-value">MySQL</p>
                  <p className="stat-label">Database</p>
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-icon">
                  <i className="fas fa-mobile-alt"></i>
                </div>
                <div className="stat-info">
                  <p className="stat-value">Yes</p>
                  <p className="stat-label">Responsive</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="demo-footer">
        <p>🚀 Authentication system berhasil terintegrasi dengan database!</p>
        <p>Dokumentasi lengkap tersedia di <code>AUTH_SETUP.md</code></p>
      </div>
    </div>
  );
};

export default AuthDemo;
