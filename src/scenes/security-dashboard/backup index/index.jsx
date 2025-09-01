import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Paper, 
  Card, 
  CardContent, 
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
  Avatar,
  LinearProgress,
  Skeleton,
  Badge,
  Fade,
  Zoom
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { 
  Security, 
  Videocam, 
  Warning, 
  CheckCircle, 
  Person, 
  LocationOn,
  AccessTime,
  Shield,
  Notifications,
  MonitorHeart,
  TrendingUp,
  Speed,
  Refresh,
  Close
} from '@mui/icons-material';
import Header from '../../components/Header';

// Memoized components for better performance
const StatCard = memo(({ title, value, subtitle, progress, trend, icon, color, onClick }) => {
  return (
    <Zoom in timeout={300}>
      <Card 
        onClick={onClick}
        sx={{ 
          borderRadius: '16px',
          cursor: onClick ? 'pointer' : 'default',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
          border: `1px solid ${color}20`,
          '&:hover': onClick ? { 
            transform: 'translateY(-4px)',
            boxShadow: `0 12px 40px ${color}25`,
            borderColor: `${color}40`
          } : {},
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '80px',
            height: '80px',
            background: `linear-gradient(135deg, ${color}20 0%, ${color}10 100%)`,
            borderRadius: '0 0 0 80px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            p: 1
          }}
        >
          {React.cloneElement(icon, { 
            sx: { fontSize: '24px', color: color, opacity: 0.8 } 
          })}
        </Box>
        
        <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
          <Typography variant="h3" fontWeight="bold" color={color} mb={0.5}>
            {value}
          </Typography>
          <Typography variant="h6" fontWeight="600" mb={1}>
            {title}
          </Typography>
          <Typography variant="body2" color="textSecondary" mb={2}>
            {subtitle}
          </Typography>
          
          <Box display="flex" alignItems="center" gap={1}>
            <LinearProgress 
              variant="determinate" 
              value={progress * 100} 
              sx={{ 
                flex: 1, 
                height: 6, 
                borderRadius: 3,
                backgroundColor: `${color}15`,
                '& .MuiLinearProgress-bar': {
                  backgroundColor: color,
                  borderRadius: 3
                }
              }} 
            />
            {trend && (
              <Chip 
                icon={<TrendingUp sx={{ fontSize: '14px !important' }} />}
                label={trend}
                size="small"
                sx={{ 
                  backgroundColor: `${color}20`,
                  color: color,
                  fontWeight: 600,
                  fontSize: '11px'
                }}
              />
            )}
          </Box>
        </CardContent>
      </Card>
    </Zoom>
  );
});

const AlertItem = memo(({ alert, onResolve }) => {
  const getAlertColor = useCallback((type) => {
    switch (type) {
      case 'error': return '#ef4444';
      case 'warning': return '#f59e0b';
      case 'info': return '#3b82f6';
      default: return '#10b981';
    }
  }, []);

  const getAlertIcon = useCallback((type) => {
    switch (type) {
      case 'error': return <Warning />;
      case 'warning': return <Warning />;
      case 'info': return <Notifications />;
      default: return <CheckCircle />;
    }
  }, []);

  return (
    <Fade in timeout={300}>
      <Card 
        sx={{ 
          mb: 2,
          borderRadius: '12px',
          border: `1px solid ${getAlertColor(alert.type)}30`,
          backgroundColor: `${getAlertColor(alert.type)}08`,
          transition: 'all 0.2s ease'
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box display="flex" alignItems="flex-start" gap={2}>
            <Avatar 
              sx={{ 
                bgcolor: getAlertColor(alert.type), 
                width: 32, 
                height: 32 
              }}
            >
              {React.cloneElement(getAlertIcon(alert.type), { sx: { fontSize: 18 } })}
            </Avatar>
            
            <Box flex={1}>
              <Typography variant="body1" fontWeight="600" mb={0.5}>
                {alert.message}
              </Typography>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <AccessTime sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="caption" color="textSecondary">
                  {alert.time}
                </Typography>
              </Box>
              
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Chip 
                  label={alert.status}
                  size="small"
                  sx={{ 
                    backgroundColor: alert.status === 'active' ? '#ef444415' : 
                                   alert.status === 'resolved' ? '#10b98115' : '#f59e0b15',
                    color: alert.status === 'active' ? '#ef4444' : 
                           alert.status === 'resolved' ? '#10b981' : '#f59e0b',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    fontSize: '10px'
                  }}
                />
                
                {alert.status === 'active' && onResolve && (
                  <Button 
                    size="small" 
                    onClick={() => onResolve(alert.id)}
                    sx={{ 
                      color: getAlertColor(alert.type),
                      '&:hover': { backgroundColor: `${getAlertColor(alert.type)}15` }
                    }}
                  >
                    Resolve
                  </Button>
                )}
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Fade>
  );
});

const SystemStatusCard = memo(({ system, status, lastChecked }) => {
  const isOnline = status === 'online';
  const color = isOnline ? '#10b981' : '#ef4444';
  
  return (
    <Card 
      sx={{ 
        borderRadius: '12px',
        border: `2px solid ${color}30`,
        backgroundColor: `${color}08`,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 25px ${color}20`
        }
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.5}>
          <Typography variant="h6" fontWeight="600">
            {system.replace(/([A-Z])/g, ' $1').trim()}
          </Typography>
          <Badge 
            variant="dot" 
            sx={{ 
              '& .MuiBadge-badge': { 
                backgroundColor: color,
                animation: isOnline ? 'pulse 2s infinite' : 'none',
                '@keyframes pulse': {
                  '0%': { opacity: 1 },
                  '50%': { opacity: 0.5 },
                  '100%': { opacity: 1 },
                }
              } 
            }}
          >
            {isOnline ? (
              <CheckCircle sx={{ color: color, fontSize: 24 }} />
            ) : (
              <Warning sx={{ color: color, fontSize: 24 }} />
            )}
          </Badge>
        </Box>
        
        <Typography 
          variant="body2" 
          color={color}
          fontWeight="700"
          textTransform="uppercase"
          mb={1}
        >
          {status}
        </Typography>
        
        {lastChecked && (
          <Typography variant="caption" color="textSecondary">
            Last checked: {lastChecked}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
});

const QuickActionCard = memo(({ title, subtitle, icon, color, onClick, loading = false }) => (
  <Card 
    onClick={!loading ? onClick : undefined}
    sx={{ 
      borderRadius: '16px',
      cursor: loading ? 'not-allowed' : 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
      opacity: loading ? 0.7 : 1,
      '&:hover': !loading ? { 
        transform: 'translateY(-8px) scale(1.02)',
        boxShadow: `0 20px 40px ${color}40`
      } : {},
      '&:active': !loading ? {
        transform: 'translateY(-4px) scale(1.01)',
      } : {}
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        top: -20,
        right: -20,
        width: 80,
        height: 80,
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)'
      }}
    />
    
    <CardContent sx={{ textAlign: 'center', p: 3, position: 'relative', zIndex: 1 }}>
      {loading ? (
        <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
          <Skeleton variant="circular" width={40} height={40} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
          <Skeleton variant="text" width="80%" sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
          <Skeleton variant="text" width="60%" sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
        </Box>
      ) : (
        <>
          <Box mb={1.5}>
            {React.cloneElement(icon, { sx: { fontSize: 40 } })}
          </Box>
          <Typography variant="h6" fontWeight="700" mb={0.5}>
            {title}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            {subtitle}
          </Typography>
        </>
      )}
    </CardContent>
  </Card>
));

const SecurityDashboard = () => {
  console.log('SecurityDashboard component loading...');
  const theme = useTheme();
  const navigate = useNavigate();
  
  console.log('Theme:', theme);
  console.log('Navigate function:', navigate);
  
  // Optimized state management
  const [dashboardData, setDashboardData] = useState({
    stats: {
      activeCameras: 24,
      totalCameras: 28,
      activeAlerts: 3,
      securityPersonnel: 12,
      systemStatus: 'online'
    },
    alerts: [
      { id: 1, type: 'warning', message: 'Motion detected in restricted area - Building A', time: '10:30 AM', status: 'active' },
      { id: 2, type: 'info', message: 'New personnel checked in - Main Gate', time: '10:15 AM', status: 'resolved' },
      { id: 3, type: 'error', message: 'Camera offline - Parking Lot B', time: '09:45 AM', status: 'pending' }
    ],
    systemStatus: {
      cctv: { status: 'online', lastChecked: '2 min ago' },
      accessControl: { status: 'online', lastChecked: '1 min ago' },
      fireAlarm: { status: 'online', lastChecked: '3 min ago' },
      emergencySystem: { status: 'online', lastChecked: '1 min ago' }
    }
  });

  const [uiState, setUiState] = useState({
    emergencyDialog: false,
    snackbar: { open: false, message: '', severity: 'success' },
    loadingActions: {}
  });

  // Memoized calculations
  const cameraProgress = useMemo(() => 
    dashboardData.stats.activeCameras / dashboardData.stats.totalCameras, 
    [dashboardData.stats.activeCameras, dashboardData.stats.totalCameras]
  );

  const systemHealthScore = useMemo(() => {
    const onlineSystems = Object.values(dashboardData.systemStatus).filter(
      system => system.status === 'online'
    ).length;
    return onlineSystems / Object.keys(dashboardData.systemStatus).length;
  }, [dashboardData.systemStatus]);

  // Optimized handlers with useCallback
  const showSnackbar = useCallback((message, severity = 'success') => {
    setUiState(prev => ({
      ...prev,
      snackbar: { open: true, message, severity }
    }));
  }, []);

  const addAlert = useCallback((alert) => {
    setDashboardData(prev => ({
      ...prev,
      alerts: [
        { id: Date.now(), ...alert, time: new Date().toLocaleTimeString() },
        ...prev.alerts.slice(0, 4) // Keep only 5 most recent alerts
      ]
    }));
  }, []);

  const resolveAlert = useCallback((alertId) => {
    setDashboardData(prev => ({
      ...prev,
      alerts: prev.alerts.map(alert => 
        alert.id === alertId ? { ...alert, status: 'resolved' } : alert
      )
    }));
    showSnackbar('Alert resolved successfully', 'success');
  }, [showSnackbar]);

  const handleQuickAction = useCallback(async (actionType, route, message) => {
    setUiState(prev => ({
      ...prev,
      loadingActions: { ...prev.loadingActions, [actionType]: true }
    }));

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    addAlert({
      type: 'info',
      message: `${actionType} accessed`,
      status: 'resolved'
    });

    showSnackbar(message, 'info');
    
    setUiState(prev => ({
      ...prev,
      loadingActions: { ...prev.loadingActions, [actionType]: false }
    }));

    navigate(route);
  }, [addAlert, showSnackbar, navigate]);

  const quickActions = useMemo(() => [
    {
      title: 'CCTV Monitor',
      subtitle: 'View live camera feeds',
      icon: <Videocam />,
      color: '#667eea',
      action: () => handleQuickAction('CCTV Monitor', '/cctv', 'Opening CCTV Monitor System')
    },
    {
      title: 'Emergency Alert',
      subtitle: 'Trigger emergency protocols',
      icon: <Warning />,
      color: '#ef4444',
      action: () => setUiState(prev => ({ ...prev, emergencyDialog: true }))
    },
    {
      title: 'Access Control',
      subtitle: 'Manage building access',
      icon: <Person />,
      color: '#10b981',
      action: () => handleQuickAction('Access Control', '/access-control', 'Accessing Security Control Panel')
    },
    {
      title: 'Patrol Routes',
      subtitle: 'Monitor security patrols',
      icon: <LocationOn />,
      color: '#f59e0b',
      action: () => handleQuickAction('Patrol Management', '/patrol-management', 'Loading Patrol Management System')
    }
  ], [handleQuickAction]);

  const confirmEmergencyAlert = useCallback(async () => {
    setUiState(prev => ({ ...prev, emergencyDialog: false }));
    
    addAlert({
      type: 'error',
      message: 'Emergency Alert System Activated!',
      status: 'active'
    });

    showSnackbar('🚨 Emergency Alert Activated! All personnel notified.', 'error');
    
    // Simulate delay then navigate
    setTimeout(() => navigate('/emergency-system'), 1000);
  }, [addAlert, showSnackbar, navigate]);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time updates
      setDashboardData(prev => ({
        ...prev,
        systemStatus: {
          ...prev.systemStatus,
          cctv: { ...prev.systemStatus.cctv, lastChecked: 'Just now' }
        }
      }));
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  console.log('About to render SecurityDashboard');

  try {
    return (
      <Box m="20px">
        <Header 
          title="SECURITY DASHBOARD" 
          subtitle="Real-time Security Monitoring & Control Center" 
        />

      {/* Enhanced Stats Overview */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Cameras"
            value={`${dashboardData.stats.activeCameras}/${dashboardData.stats.totalCameras}`}
            subtitle="Real-time monitoring"
            progress={cameraProgress}
            trend="85.7%"
            icon={<Videocam />}
            color="#3b82f6"
            onClick={() => navigate('/cctv')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Alerts"
            value={dashboardData.stats.activeAlerts.toString()}
            subtitle="Requires attention"
            progress={0.75}
            trend={dashboardData.stats.activeAlerts > 0 ? "Alert!" : "Clear"}
            icon={<Warning />}
            color={dashboardData.stats.activeAlerts > 0 ? "#ef4444" : "#10b981"}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Security Personnel"
            value={dashboardData.stats.securityPersonnel.toString()}
            subtitle="Currently on duty"
            progress={0.8}
            trend="On Duty"
            icon={<Shield />}
            color="#8b5cf6"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="System Health"
            value={`${Math.round(systemHealthScore * 100)}%`}
            subtitle="All systems operational"
            progress={systemHealthScore}
            trend="Optimal"
            icon={<MonitorHeart />}
            color="#10b981"
          />
        </Grid>
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Enhanced Recent Alerts */}
        <Grid item xs={12} md={6}>
          <Paper 
            sx={{ 
              p: 3, 
              height: '500px',
              backgroundColor: theme.palette.background.alt,
              borderRadius: '16px',
              border: '1px solid',
              borderColor: theme.palette.divider
            }}
          >
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
              <Box display="flex" alignItems="center" gap={1}>
                <Notifications sx={{ color: theme.palette.secondary.main }} />
                <Typography variant="h5" fontWeight="700">
                  Security Alerts
                </Typography>
                <Badge badgeContent={dashboardData.stats.activeAlerts} color="error" />
              </Box>
              <Button 
                size="small" 
                startIcon={<Refresh />}
                onClick={() => showSnackbar('Alerts refreshed', 'info')}
              >
                Refresh
              </Button>
            </Box>
            
            <Box sx={{ height: '400px', overflowY: 'auto', pr: 1 }}>
              {dashboardData.alerts.map((alert) => (
                <AlertItem 
                  key={alert.id} 
                  alert={alert} 
                  onResolve={resolveAlert}
                />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Enhanced System Status */}
        <Grid item xs={12} md={6}>
          <Paper 
            sx={{ 
              p: 3, 
              height: '500px',
              backgroundColor: theme.palette.background.alt,
              borderRadius: '16px',
              border: '1px solid',
              borderColor: theme.palette.divider
            }}
          >
            <Box display="flex" alignItems="center" gap={1} mb={3}>
              <Security sx={{ color: theme.palette.secondary.main }} />
              <Typography variant="h5" fontWeight="700">
                System Status
              </Typography>
              <Chip 
                icon={<Speed />}
                label={`${Math.round(systemHealthScore * 100)}% Health`}
                color="success"
                size="small"
              />
            </Box>
            
            <Grid container spacing={2}>
              {Object.entries(dashboardData.systemStatus).map(([system, data]) => (
                <Grid item xs={12} sm={6} key={system}>
                  <SystemStatusCard 
                    system={system} 
                    status={data.status}
                    lastChecked={data.lastChecked}
                  />
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Enhanced Quick Actions */}
        <Grid item xs={12}>
          <Paper 
            sx={{ 
              p: 3,
              backgroundColor: theme.palette.background.alt,
              borderRadius: '16px',
              border: '1px solid',
              borderColor: theme.palette.divider
            }}
          >
            <Typography variant="h5" fontWeight="700" mb={3}>
              Quick Security Actions
            </Typography>
            <Grid container spacing={3}>
              {quickActions.map((action, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <QuickActionCard
                    title={action.title}
                    subtitle={action.subtitle}
                    icon={action.icon}
                    color={action.color}
                    onClick={action.action}
                    loading={uiState.loadingActions[action.title]}
                  />
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      {/* Enhanced Emergency Dialog */}
      <Dialog
        open={uiState.emergencyDialog}
        onClose={() => setUiState(prev => ({ ...prev, emergencyDialog: false }))}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '16px' }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <Box display="flex" alignItems="center" gap={1}>
            <Warning />
            Emergency Alert Confirmation
          </Box>
          <Button 
            onClick={() => setUiState(prev => ({ ...prev, emergencyDialog: false }))}
            sx={{ color: 'white', minWidth: 'auto', p: 0.5 }}
          >
            <Close />
          </Button>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone and will trigger building-wide protocols.
          </Alert>
          <Typography>
            Are you sure you want to trigger the emergency alert system? 
            This will notify all security personnel and activate emergency protocols.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button 
            onClick={() => setUiState(prev => ({ ...prev, emergencyDialog: false }))}
            variant="outlined"
            fullWidth
          >
            Cancel
          </Button>
          <Button 
            onClick={confirmEmergencyAlert}
            variant="contained"
            fullWidth
            sx={{ 
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              '&:hover': { background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }
            }}
          >
            Confirm Emergency Alert
          </Button>
        </DialogActions>
      </Dialog>

      {/* Enhanced Snackbar */}
      <Snackbar
        open={uiState.snackbar.open}
        autoHideDuration={4000}
        onClose={() => setUiState(prev => ({ ...prev, snackbar: { ...prev.snackbar, open: false } }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setUiState(prev => ({ ...prev, snackbar: { ...prev.snackbar, open: false } }))}
          severity={uiState.snackbar.severity}
          sx={{ 
            width: '100%',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
          }}
        >
          {uiState.snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
  } catch (error) {
    console.error('SecurityDashboard render error:', error);
    return (
      <Box m="20px">
        <Typography variant="h4" color="error">
          Error loading Security Dashboard: {error.message}
        </Typography>
      </Box>
    );
  }
};

export default SecurityDashboard;