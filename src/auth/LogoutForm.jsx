import React, { useState } from "react";
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LogoutForm = () => {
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
    <div style={{ 
      display: "flex", 
      flexDirection: "column", 
      alignItems: "center", 
      justifyContent: "center",
      minHeight: "100vh",
      backgroundColor: "#f5f5f5"
    }}>
      <div style={{
        backgroundColor: "white",
        padding: "40px",
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        textAlign: "center",
        maxWidth: "400px"
      }}>
        <h2 style={{ marginBottom: "20px", color: "#333" }}>Logout Confirmation</h2>
        <p style={{ marginBottom: "30px", color: "#666" }}>
          Hello {user?.first_name || user?.username}! Are you sure you want to logout?
        </p>
        <div style={{ display: "flex", gap: "15px", justifyContent: "center" }}>
          <button
            type="button"
            onClick={handleCancel}
            disabled={isLoading}
            style={{ 
              padding: "12px 24px", 
              fontSize: "16px", 
              cursor: "pointer",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              minWidth: "100px"
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoading}
            style={{ 
              padding: "12px 24px", 
              fontSize: "16px", 
              cursor: "pointer",
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: "4px",
              minWidth: "100px"
            }}
          >
            {isLoading ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutForm;
