import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import {
  Box,
  Container,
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
  Badge,
  Zoom,
  Stack,
  useMediaQuery,
  Fab,
  CircularProgress
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import {
  Security,
  Videocam,
  Warning,
  CheckCircle,
  LocationOn,
  AccessTime,
  Shield,
  Notifications,
  MonitorHeart,
  TrendingUp,
  Speed,
  Close,
  ExpandMore,
  Refresh,
  LocalFireDepartment,
  Cloud
} from '@mui/icons-material';
import Header from '../../components/Header';
import { useEmergencyData } from '../../hooks/useEmergencyData';

// ---------- Helpers ----------
const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

const softLayer = (theme) => ({
  p: { xs: 2, sm: 2.5 },
  borderRadius: 3,
  background: `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha(theme.palette.background.paper, 0.85)} 100%)`,
  border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
  boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.12)}`,
});

// ---------- Memoized UI ----------
const StatCard = memo(({ title, value, subtitle, progress, trend, icon, color, onClick }) => {
  const theme = useTheme();
  const reduceMotion = usePrefersReducedMotion();
  const main = color || theme.palette.primary.main;

  return (
    <Zoom in timeout={reduceMotion ? 0 : 250}>
      <Card
        onClick={onClick}
        sx={{
          borderRadius: 3,
          cursor: onClick ? 'pointer' : 'default',
          transition: reduceMotion ? 'none' : 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
          background: `linear-gradient(135deg, ${alpha(main, 0.08)} 0%, ${alpha(main, 0.03)} 100%)`,
          border: `1px solid ${alpha(main, 0.25)}`,
          boxShadow: `0 10px 24px ${alpha(main, 0.12)}`,
          '&:hover': onClick && !reduceMotion ? {
            transform: 'translateY(-4px)',
            boxShadow: `0 14px 36px ${alpha(main, 0.18)}`,
            borderColor: alpha(main, 0.45),
          } : {},
          position: 'relative',
          overflow: 'hidden',
          minHeight: 140,
        }}
      >
        <Box aria-hidden sx={{ position: 'absolute', top: 0, right: 0, width: 84, height: 84, background: `radial-gradient(${alpha(main, 0.12)} 0%, transparent 70%)`, pointerEvents: 'none' }} />

        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            {icon && (
              <Avatar variant="rounded" sx={{ bgcolor: alpha(main, 0.15), color: main, width: 40, height: 40 }}>
                {React.cloneElement(icon, { sx: { fontSize: 22 } })}
              </Avatar>
            )}
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="h4" fontWeight={800} sx={{ color: main, lineHeight: 1.1 }}>
                {value}
              </Typography>
              <Typography variant="subtitle1" fontWeight={700} sx={{ letterSpacing: 0.2 }}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary" noWrap>
                  {subtitle}
                </Typography>
              )}
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.25 }}>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, Math.max(0, (progress || 0) * 100))}
                  sx={{
                    flex: 1,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: alpha(main, 0.15),
                    '& .MuiLinearProgress-bar': { backgroundColor: main, borderRadius: 3 },
                  }}
                />
                {trend && (
                  <Chip
                    icon={<TrendingUp sx={{ fontSize: '14px !important' }} />}
                    label={trend}
                    size="small"
                    sx={{ bgcolor: alpha(main, 0.15), color: main, fontWeight: 700, fontSize: 12 }}
                  />
                )}
              </Stack>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Zoom>
  );
});

const AlertItem = memo(({ alert, emergency, onResolve, onViewDetails }) => {
  const theme = useTheme();
  
  // Map emergency types to colors and icons
  const getEmergencyDisplay = (emergency) => {
    const typeMap = {
      fire: { 
        color: theme.palette.error.main, 
        icon: <LocalFireDepartment sx={{ fontSize: 16 }} />,
        severity: 'error',
        label: 'Fire Emergency'
      },
      smoke: { 
        color: theme.palette.warning.main, 
        icon: <Cloud sx={{ fontSize: 16 }} />,
        severity: 'warning',
        label: 'Smoke Detection'
      },
      violence: { 
        color: theme.palette.error.main, 
        icon: <Security sx={{ fontSize: 16 }} />,
        severity: 'error',
        label: 'Violence Detection'
      },
      medical: { 
        color: theme.palette.info.main, 
        icon: <Warning sx={{ fontSize: 16 }} />,
        severity: 'info',
        label: 'Medical Emergency'
      },
      security: { 
        color: theme.palette.warning.main, 
        icon: <Shield sx={{ fontSize: 16 }} />,
        severity: 'warning',
        label: 'Security Threat'
      }
    };
    
    return typeMap[emergency.type_code] || typeMap.security;
  };

  // Use emergency prop if available, otherwise use alert prop for backwards compatibility
  const data = emergency || alert;
  if (!data) return null;

  // Handle both old alert format and new emergency format
  const isEmergency = data.emergency_id;
  const display = isEmergency ? getEmergencyDisplay(data) : {
    color: theme.palette.warning.main,
    icon: <Warning sx={{ fontSize: 16 }} />,
    severity: 'warning'
  };

  const title = isEmergency ? data.title : data.message;
  const time = isEmergency ? 
    new Date(data.detected_at).toLocaleTimeString() : 
    data.time;
  const status = isEmergency ? data.status : data.status;
  const location = isEmergency ? data.location : '';

  return (
    <Card 
      sx={{ 
        borderRadius: 2, 
        background: `linear-gradient(135deg, ${alpha(display.color, 0.08)} 0%, ${alpha(display.color, 0.03)} 100%)`,
        border: `1px solid ${alpha(display.color, 0.25)}`,
        boxShadow: `0 4px 12px ${alpha(display.color, 0.15)}`,
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <Avatar 
            variant="rounded" 
            sx={{ 
              bgcolor: alpha(display.color, 0.15), 
              color: display.color, 
              width: 32, 
              height: 32 
            }}
          >
            {display.icon}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ flex: 1 }}>
                {title}
              </Typography>
              <Chip 
                label={status} 
                size="small" 
                color={display.severity}
                sx={{ fontWeight: 600, fontSize: 11 }}
              />
            </Stack>
            
            <Stack direction="row" spacing={2} alignItems="center">
              {location && (
                <Box display="flex" alignItems="center" gap={0.5}>
                  <LocationOn sx={{ fontSize: 14, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary">
                    {location}
                  </Typography>
                </Box>
              )}
              <Box display="flex" alignItems="center" gap={0.5}>
                <AccessTime sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">
                  {time}
                </Typography>
              </Box>
            </Stack>

            {onResolve && onViewDetails && (
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Button 
                  size="small" 
                  variant="outlined" 
                  onClick={() => onViewDetails(data)}
                  sx={{ fontSize: 11 }}
                >
                  Details
                </Button>
                <Button 
                  size="small" 
                  variant="contained" 
                  color={display.severity}
                  onClick={() => onResolve(data.emergency_id || data.id)}
                  sx={{ fontSize: 11 }}
                >
                  Resolve
                </Button>
              </Stack>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
});

const SystemStatusCard = memo(({ system, status, lastChecked }) => {
  const theme = useTheme();
  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return theme.palette.success.main;
      case 'warning': return theme.palette.warning.main;
      case 'offline': return theme.palette.error.main;
      default: return theme.palette.grey[500];
    }
  };

  const formatSystemName = (name) => {
    return name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
  };

  return (
    <Card sx={{ borderRadius: 2, minHeight: 80 }}>
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Box 
            sx={{ 
              width: 12, 
              height: 12, 
              borderRadius: '50%', 
              bgcolor: getStatusColor(status),
              boxShadow: `0 0 0 3px ${alpha(getStatusColor(status), 0.2)}`
            }} 
          />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="subtitle2" fontWeight={600} noWrap>
              {formatSystemName(system)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {lastChecked}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
});

const QuickActionCard = memo(({ title, subtitle, icon, color, onClick, loading }) => {
  const theme = useTheme();
  const reduceMotion = usePrefersReducedMotion();

  return (
    <Card
      onClick={onClick}
      sx={{
        borderRadius: 2,
        cursor: 'pointer',
        transition: reduceMotion ? 'none' : 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': !reduceMotion ? {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[8],
        } : {},
        minHeight: 100,
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box 
        aria-hidden 
        sx={{ 
          position: 'absolute', 
          top: 0, 
          right: 0, 
          width: 60, 
          height: 60, 
          background: `radial-gradient(${alpha(color, 0.15)} 0%, transparent 70%)`,
          pointerEvents: 'none'
        }} 
      />
      
      <CardContent sx={{ p: 1.5, display: 'flex', alignItems: 'center', flex: 1 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: '100%' }}>
          <Avatar variant="rounded" sx={{ bgcolor: alpha(color, 0.15), color: color, width: 36, height: 36 }}>
            {loading ? <CircularProgress size={20} /> : React.cloneElement(icon, { sx: { fontSize: 20 } })}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="subtitle2" fontWeight={700} noWrap>
              {title}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {subtitle}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
});

const SecurityDashboard = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  // Emergency Data Hook
  const {
    activeEmergencies,
    loading: emergencyLoading,
    error: emergencyError,
    refreshActiveEmergencies,
    resolveEmergency
  } = useEmergencyData();

  // Media Query Hooks
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Dashboard state
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    stats: {
      activeCameras: 8,
      totalCameras: 12,
      activeAlerts: 0, // Will be synced with emergency data
      securityPersonnel: 5,
    },
    systemStatus: {
      yoloDetection: { status: 'online', lastChecked: '2 mins ago' },
      database: { status: 'online', lastChecked: '1 min ago' },
      telegramBot: { status: 'online', lastChecked: '30 secs ago' },
      cctvSystem: { status: 'online', lastChecked: '1 min ago' },
    }
  });

  const [uiState, setUiState] = useState({
    showAllAlerts: false,
    emergencyDialog: false,
    snackbar: { open: false, message: '', severity: 'info' },
    loadingActions: {}
  });

  // Sync active alerts count with emergency data
  const activeAlertsCount = useMemo(() => {
    return activeEmergencies.filter(e => e.status === 'active' || e.status === 'in_progress').length;
  }, [activeEmergencies]);

  useEffect(() => {
    setDashboardData(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        activeAlerts: activeAlertsCount
      }
    }));
  }, [activeAlertsCount]);

  // Calculate metrics
  const systemHealthScore = useMemo(() => {
    const systems = Object.values(dashboardData.systemStatus);
    const onlineCount = systems.filter(s => s.status === 'online').length;
    return onlineCount / systems.length;
  }, [dashboardData.systemStatus]);

  const cameraProgress = useMemo(() => {
    return dashboardData.stats.activeCameras / dashboardData.stats.totalCameras;
  }, [dashboardData.stats]);

  // Quick actions
  const quickActions = useMemo(() => [
    {
      title: 'CCTV Monitor',
      subtitle: 'Live camera feeds',
      icon: <Videocam />,
      color: theme.palette.primary.main,
      action: () => navigate('/cctv')
    },
    {
      title: 'Emergency System',
      subtitle: 'Emergency protocols',
      icon: <LocalFireDepartment />,
      color: theme.palette.error.main,
      action: () => navigate('/emergency-system')
    },
    {
      title: 'Security Team',
      subtitle: 'Personnel management',
      icon: <Shield />,
      color: theme.palette.secondary.main,
      action: () => navigate('/security-team')
    },
    {
      title: 'Patrol Routes',
      subtitle: 'Route monitoring',
      icon: <LocationOn />,
      color: theme.palette.info.main,
      action: () => navigate('/patrol-management')
    },
    {
      title: 'System Health',
      subtitle: 'Monitor all systems',
      icon: <MonitorHeart />,
      color: theme.palette.success.main,
      action: () => {}
    },
    {
      title: 'Emergency Alert',
      subtitle: 'Trigger emergency',
      icon: <Warning />,
      color: theme.palette.warning.main,
      action: () => setUiState(prev => ({ ...prev, emergencyDialog: true }))
    }
  ], [theme, navigate]);

  // Handlers
  const fetchDashboardStats = useCallback(async () => {
    setLoading(true);
    try {
      // Simulate API call - replace with real backend call
      await new Promise(resolve => setTimeout(resolve, 1000));
      refreshActiveEmergencies();
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  }, [refreshActiveEmergencies]);

  const resolveEmergencyAlert = useCallback(async (emergencyId) => {
    try {
      await resolveEmergency(emergencyId);
      setUiState(prev => ({
        ...prev,
        snackbar: {
          open: true,
          message: 'Emergency resolved successfully',
          severity: 'success'
        }
      }));
    } catch (error) {
      setUiState(prev => ({
        ...prev,
        snackbar: {
          open: true,
          message: 'Failed to resolve emergency',
          severity: 'error'
        }
      }));
    }
  }, [resolveEmergency]);

  const viewEmergencyDetails = useCallback((emergency) => {
    navigate(`/emergency-system?emergency=${emergency.emergency_id}`);
  }, [navigate]);

  const confirmEmergencyAlert = useCallback(() => {
    setUiState(prev => ({
      ...prev,
      emergencyDialog: false,
      snackbar: {
        open: true,
        message: 'Emergency alert system activated',
        severity: 'warning'
      }
    }));
  }, []);

  // Initial load
  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  // Auto-refresh effect
  useEffect(() => {
    const interval = setInterval(() => {
      refreshActiveEmergencies();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [refreshActiveEmergencies]);

  // Loading keseluruhan halaman (pertahankan UX stabil)
  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh" gap={2}>
          <CircularProgress />
          <Typography>Loading Security Dashboard...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, sm: 3 } }}>
      <Header 
        title="SECURITY DASHBOARD" 
        subtitle={loading ? "Loading real-time data..." : "Real-time Security Monitoring & Control Center"}
      />

      {/* Debug Info */}
      {emergencyError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Emergency Data Error: {JSON.stringify(emergencyError)}
        </Alert>
      )}

      {/* Refresh Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={fetchDashboardStats}
          disabled={loading}
          size="small"
          sx={{ borderRadius: 2 }}
        >
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </Button>
      </Box>

      {/* Stats */}
      <Grid container spacing={2.5} sx={{ mb: 0.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Active Cameras" 
            value={loading ? "..." : `${dashboardData.stats.activeCameras}/${dashboardData.stats.totalCameras}`} 
            subtitle="Real-time monitoring" 
            progress={loading ? 0 : cameraProgress} 
            trend={loading ? "..." : `${Math.round(cameraProgress * 100)}%`} 
            icon={<Videocam />} 
            color={theme.palette.info.main} 
            onClick={() => navigate('/cctv')} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Alerts" value={String(dashboardData.stats.activeAlerts)} subtitle="Requires attention" progress={Math.min(1, dashboardData.stats.activeAlerts / 4)} trend={dashboardData.stats.activeAlerts > 0 ? 'Alert!' : 'Clear'} icon={<Warning />} color={theme.palette.error.main} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Security Personnel" 
            value={loading ? "..." : String(dashboardData.stats.securityPersonnel)} 
            subtitle="Currently on duty" 
            progress={loading ? 0 : 0.8} 
            trend="On Duty" 
            icon={<Shield />} 
            color={theme.palette.secondary.main} 
            onClick={() => navigate('/security-team')} 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="System Health" value={`${Math.round(systemHealthScore * 100)}%`} subtitle="All systems operational" progress={systemHealthScore} trend="Optimal" icon={<MonitorHeart />} color={theme.palette.success.main} />
        </Grid>
      </Grid>

      {/* Content */}
      <Grid container spacing={2.5}>
        {/* Alerts - Real Emergency Data */}
        <Grid item xs={12} md={6} sx={{ display: 'flex', flexDirection: 'column', mt: 2 }}>
          <Paper sx={{ ...softLayer(theme), p: 2, flexGrow: 1, maxHeight: 360, position: 'relative', pb: 7 }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
              <Notifications sx={{ color: theme.palette.secondary.main }} />
              <Typography variant="h6" fontWeight={800} sx={{ background: `linear-gradient(90deg, ${theme.palette.text.primary} 0%, ${alpha(theme.palette.text.primary, 0.6)} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '0.3px' }}>Emergency Alerts</Typography>
              <Box sx={{ ml: 'auto' }}>
                <Chip 
                  icon={<Badge badgeContent={dashboardData.stats.activeAlerts} color="error" />} 
                  label={`${dashboardData.stats.activeAlerts} Active`} 
                  size="small" 
                  sx={{ 
                    bgcolor: alpha(theme.palette.error.main, 0.15), 
                    color: theme.palette.error.main, 
                    borderRadius: 1.5, 
                    fontWeight: 700 
                  }} 
                />
              </Box>
            </Stack>

            <Grid container spacing={1.5}>
              {emergencyLoading ? (
                <Grid item xs={12}>
                  <Box display="flex" alignItems="center" justifyContent="center" p={2}>
                    <CircularProgress size={20} />
                    <Typography variant="body2" color="text.secondary" ml={1}>
                      Loading emergencies...
                    </Typography>
                  </Box>
                </Grid>
              ) : activeEmergencies.filter(e => e.status === 'active' || e.status === 'in_progress').length === 0 ? (
                <Grid item xs={12}>
                  <Box display="flex" alignItems="center" gap={1} p={1}>
                    <CheckCircle sx={{ color: theme.palette.success.main, fontSize: 20 }} />
                    <Typography variant="body2" color="text.secondary">
                      No active emergencies. All systems secure.
                    </Typography>
                  </Box>
                </Grid>
              ) : (
                activeEmergencies
                  .filter(emergency => emergency.status === 'active' || emergency.status === 'in_progress')
                  .slice(0, 2)
                  .map((emergency) => (
                    <Grid item xs={12} key={emergency.emergency_id}>
                      <AlertItem 
                        emergency={emergency} 
                        onResolve={resolveEmergencyAlert} 
                        onViewDetails={viewEmergencyDetails}
                      />
                    </Grid>
                  ))
              )}
            </Grid>

            {activeEmergencies.filter(e => e.status === 'active' || e.status === 'in_progress').length > 2 && (
              <Fab
                size="small"
                color="primary"
                aria-label="view more alerts"
                onClick={() => navigate('/emergency-system')}
                sx={{
                  position: 'absolute',
                  right: 16,
                  bottom: 12,
                  boxShadow: theme.shadows[4],
                }}
              >
                <ExpandMore />
              </Fab>
            )}
          </Paper>
        </Grid>

        {/* System status */}
        <Grid item xs={12} md={6} sx={{ display: 'flex', flexDirection: 'column', mt: 2 }}>
          <Paper sx={{ ...softLayer(theme), p: 2, flexGrow: 1, maxHeight: 360 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
              <Security sx={{ color: theme.palette.secondary.main }} />
              <Typography variant="h6" fontWeight={800} sx={{ background: `linear-gradient(90deg, ${theme.palette.text.primary} 0%, ${alpha(theme.palette.text.primary, 0.6)} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '0.3px' }}>System Status</Typography>
              <Chip icon={<Speed />} label={`${Math.round(systemHealthScore * 100)}% Health`} size="small" sx={{ bgcolor: alpha(theme.palette.success.main, 0.15), color: theme.palette.success.main, borderRadius: 1.5, fontWeight: 700 }} />
            </Stack>

            <Grid container spacing={1.5}>
              {Object.entries(dashboardData.systemStatus).map(([system, data]) => (
                <Grid item xs={12} sm={6} key={system}>
                  <SystemStatusCard system={system} status={data.status} lastChecked={data.lastChecked} />
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Quick actions */}
        <Grid item xs={12}>
          <Paper sx={{ ...softLayer(theme) }}>
            <Typography variant="h6" fontWeight={800} sx={{ mb: 1.5, background: `linear-gradient(90deg, ${theme.palette.text.primary} 0%, ${alpha(theme.palette.text.primary, 0.6)} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '0.3px' }}>Quick Security Actions</Typography>
            <Grid container spacing={1.5}>
              {quickActions.map((action, idx) => (
                <Grid item xs={12} sm={6} md={2} key={idx}>
                  <QuickActionCard title={action.title} subtitle={action.subtitle} icon={action.icon} color={action.color} onClick={action.action} loading={uiState.loadingActions[action.title]} />
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      {/* All Emergency Alerts Dialog */}
      <Dialog open={uiState.showAllAlerts} onClose={() => setUiState((prev) => ({ ...prev, showAllAlerts: false }))} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: { xs: 0, sm: 3 } } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box display="flex" alignItems="center" gap={1}>
            <LocalFireDepartment sx={{ color: theme.palette.error.main }} />
            All Emergency Alerts
          </Box>
          <Button onClick={() => setUiState((prev) => ({ ...prev, showAllAlerts: false }))} sx={{ minWidth: 'auto', p: 0.5 }}>
            <Close />
          </Button>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <Box sx={{ maxHeight: 420, overflowY: 'auto', p: 2 }}>
            {emergencyLoading ? (
              <Box display="flex" alignItems="center" justifyContent="center" p={4}>
                <CircularProgress />
                <Typography variant="body1" color="text.secondary" ml={2}>
                  Loading emergency data...
                </Typography>
              </Box>
            ) : activeEmergencies.length === 0 ? (
              <Box textAlign="center" p={4}>
                <CheckCircle sx={{ fontSize: 48, color: theme.palette.success.main, mb: 2 }} />
                <Typography variant="h6" color="text.primary">
                  No Emergency Alerts
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  All systems are secure and functioning normally.
                </Typography>
              </Box>
            ) : (
              activeEmergencies.map((emergency) => (
                <Box key={emergency.emergency_id} sx={{ mb: 1.25 }}>
                  <AlertItem 
                    emergency={emergency} 
                    onResolve={resolveEmergencyAlert} 
                    onViewDetails={viewEmergencyDetails}
                    expanded={true}
                  />
                </Box>
              ))
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button 
            variant="outlined" 
            onClick={() => navigate('/emergency-system')}
            startIcon={<Cloud />}
          >
            View Emergency System
          </Button>
          <Button 
            variant="outlined" 
            onClick={() => setUiState((prev) => ({ ...prev, showAllAlerts: false }))}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Emergency Dialog */}
      <Dialog open={uiState.emergencyDialog} onClose={() => setUiState((prev) => ({ ...prev, emergencyDialog: false }))} maxWidth="sm" fullWidth fullScreen={isSmallScreen} PaperProps={{ sx: { borderRadius: { xs: 0, sm: 3 } } }}>
        <DialogTitle sx={{ background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${alpha(theme.palette.error.main, 0.9)} 100%)`, color: theme.palette.getContrastText(theme.palette.error.main), display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Stack direction="row" spacing={1} alignItems="center"><Warning /> Emergency Alert Confirmation</Stack>
          <Button onClick={() => setUiState((prev) => ({ ...prev, emergencyDialog: false }))} sx={{ color: 'inherit', minWidth: 'auto', p: 0.5 }}><Close /></Button>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Alert severity="warning" sx={{ mb: 2 }}>This action cannot be undone and will trigger building-wide protocols.</Alert>
          <Typography>Are you sure you want to trigger the emergency alert system? This will notify all security personnel and activate emergency protocols.</Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={() => setUiState((prev) => ({ ...prev, emergencyDialog: false }))} variant="outlined" fullWidth>Cancel</Button>
          <Button onClick={confirmEmergencyAlert} variant="contained" fullWidth sx={{ background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${alpha(theme.palette.error.main, 0.9)} 100%)`, '&:hover': { background: `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.9)} 0%, ${alpha(theme.palette.error.main, 0.8)} 100%)` } }}>Confirm Emergency Alert</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={uiState.snackbar.open} autoHideDuration={4000} onClose={() => setUiState((prev) => ({ ...prev, snackbar: { ...prev.snackbar, open: false } }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setUiState((prev) => ({ ...prev, snackbar: { ...prev.snackbar, open: false } }))} severity={uiState.snackbar.severity} sx={{ width: '100%', borderRadius: 2, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
          {uiState.snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default SecurityDashboard;
