import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// Base API URL
// API endpoints
const API_BASE = 'http://localhost:5000/api/emergencies';

// Custom hook for emergency data management
export const useEmergencyData = () => {
  const [activeEmergencies, setActiveEmergencies] = useState([]);
  const [emergencyTypes, setEmergencyTypes] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get auth token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  };

  // API call with auth headers
  const apiCall = useCallback(async (endpoint, options = {}) => {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    try {
      const response = await axios({
        url: `${API_BASE}${endpoint}`,
        headers,
        ...options,
      });
      return response.data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error.response?.data || error;
    }
  }, []);

  // Fetch active emergencies
  const fetchActiveEmergencies = useCallback(async () => {
    try {
      const response = await apiCall('/active');
      if (response.success) {
        setActiveEmergencies(response.data);
      }
    } catch (error) {
      console.error('Error fetching active emergencies:', error);
      setError('Failed to fetch active emergencies');
    }
  }, [apiCall]);

  // Fetch emergency types
  const fetchEmergencyTypes = useCallback(async () => {
    try {
      const response = await apiCall('/types');
      if (response.success) {
        setEmergencyTypes(response.data);
      }
    } catch (error) {
      console.error('Error fetching emergency types:', error);
      setError('Failed to fetch emergency types');
    }
  }, [apiCall]);

  // Fetch statistics
  const fetchStatistics = useCallback(async () => {
    try {
      const response = await apiCall('/statistics');
      if (response.success) {
        setStatistics(response.data);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
      setError('Failed to fetch statistics');
    }
  }, [apiCall]);

  // Create new emergency
  const createEmergency = useCallback(async (emergencyData) => {
    try {
      const response = await apiCall('/create', {
        method: 'POST',
        data: emergencyData,
      });
      
      if (response.success) {
        // Refresh active emergencies after creating new one
        await fetchActiveEmergencies();
        return response.data;
      }
    } catch (error) {
      console.error('Error creating emergency:', error);
      throw error;
    }
  }, [apiCall, fetchActiveEmergencies]);

  // Update emergency status
  const updateEmergencyStatus = useCallback(async (emergencyId, statusData) => {
    try {
      const response = await apiCall(`/status/${emergencyId}`, {
        method: 'PUT',
        data: statusData,
      });
      
      if (response.success) {
        // Refresh active emergencies after status update
        await fetchActiveEmergencies();
        return response.data;
      }
    } catch (error) {
      console.error('Error updating emergency status:', error);
      throw error;
    }
  }, [apiCall, fetchActiveEmergencies]);

  // Get response logs for specific emergency
  const getResponseLogs = useCallback(async (emergencyId) => {
    try {
      const response = await apiCall(`/emergencies/response-logs/${emergencyId}`);
      if (response.success) {
        return response.data;
      }
    } catch (error) {
      console.error('Error fetching response logs:', error);
      throw error;
    }
  }, [apiCall]);

  // Get metrics for specific emergency
  const getMetrics = useCallback(async (emergencyId) => {
    try {
      const response = await apiCall(`/emergencies/metrics/${emergencyId}`);
      if (response.success) {
        return response.data;
      }
    } catch (error) {
      console.error('Error fetching metrics:', error);
      throw error;
    }
  }, [apiCall]);

  // Initial data load
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        await Promise.all([
          fetchActiveEmergencies(),
          fetchEmergencyTypes(),
          fetchStatistics(),
        ]);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [fetchActiveEmergencies, fetchEmergencyTypes, fetchStatistics]);

  // Auto-refresh active emergencies every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchActiveEmergencies();
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, [fetchActiveEmergencies]);

  // Auto-refresh statistics every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchStatistics();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [fetchStatistics]);

  return {
    // Data
    activeEmergencies,
    emergencyTypes,
    statistics,
    loading,
    error,
    
    // Actions
    createEmergency,
    updateEmergencyStatus,
    getResponseLogs,
    getMetrics,
    
    // Manual refresh functions
    refreshActiveEmergencies: fetchActiveEmergencies,
    refreshStatistics: fetchStatistics,
    refreshEmergencyTypes: fetchEmergencyTypes,
  };
};

// Helper function to format emergency type data for UI components
export const formatEmergencyTypeForUI = (dbType) => {
  if (!dbType) return null;
  
  return {
    value: dbType.type_code,
    label: dbType.type_name,
    icon: dbType.icon_name,
    color: dbType.color_code,
    severity: dbType.severity,
    description: dbType.description,
    protocol: dbType.default_protocol,
  };
};

// Helper function to format active emergency data for UI
export const formatActiveEmergencyForUI = (dbEmergency) => {
  if (!dbEmergency) return null;
  
  return {
    id: dbEmergency.id,
    emergencyId: dbEmergency.emergency_id,
    type: dbEmergency.type_code,
    title: dbEmergency.title,
    description: dbEmergency.description,
    location: dbEmergency.location,
    confidence: dbEmergency.confidence_level,
    severity: dbEmergency.severity,
    status: dbEmergency.status,
    detectedAt: dbEmergency.detected_at,
    acknowledgedAt: dbEmergency.acknowledged_at,
    resolvedAt: dbEmergency.resolved_at,
    responders: dbEmergency.responders ? JSON.parse(dbEmergency.responders) : [],
    telegramSent: dbEmergency.telegram_sent,
    imagePath: dbEmergency.image_path,
    metadata: dbEmergency.detection_metadata ? JSON.parse(dbEmergency.detection_metadata) : {},
    
    // Type information
    typeName: dbEmergency.type_name,
    typeColor: dbEmergency.color_code,
    typeIcon: dbEmergency.icon_name,
    typeSeverity: dbEmergency.type_severity,
    
    // UI formatted time
    time: new Date(dbEmergency.detected_at).toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    }),
    
    // UI formatted priority
    priority: dbEmergency.severity === 'critical' ? 'high' : 
              dbEmergency.severity === 'high' ? 'high' : 'medium',
  };
};

export default useEmergencyData;
