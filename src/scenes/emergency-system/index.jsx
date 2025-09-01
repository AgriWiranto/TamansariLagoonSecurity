import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Card,
  CardContent,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Tooltip,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
  Badge,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import {
  Warning,
  LocalFireDepartment,
  Security as SecurityIcon,
  MedicalServices,
  LocationOn,
  AccessTime,
  Stop,
  Assignment,
  InfoOutlined,
  PlayArrow,
  Refresh,
  CheckCircle,
} from '@mui/icons-material';
import Header from '../../components/Header';
import FireDetectionStream from '../../components/FireDetectionStream';
import { useEmergencyData, formatActiveEmergencyForUI, formatEmergencyTypeForUI } from '../../hooks/useEmergencyData';

/**
 * EmergencySystem - Database connected with real-time updates
 * - Connects to emergency database tables
 * - Live updates when AI detects emergencies
 * - Real-time status tracking
 */

const EmergencySystem = () => {
  const theme = useTheme();

  // Database connection hook
  const {
    activeEmergencies: dbEmergencies,
    emergencyTypes: dbTypes,
    statistics,
    loading,
    error,
    updateEmergencyStatus,
    refreshActiveEmergencies,
  } = useEmergencyData();

  // Auto-refresh Active Emergencies every 15 seconds
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      refreshActiveEmergencies();
      setLastRefresh(new Date());
    }, 15000); // 15 seconds

    // Cleanup interval on component unmount
    return () => clearInterval(refreshInterval);
  }, [refreshActiveEmergencies]);

  // Format data for UI
  const activeEmergencies = useMemo(() => {
    return dbEmergencies.map(formatActiveEmergencyForUI).filter(Boolean);
  }, [dbEmergencies]);

  const emergencyTypes = useMemo(() => {
    return dbTypes.map(formatEmergencyTypeForUI).filter(Boolean);
  }, [dbTypes]);

  // Default protocols (fallback when no database connection)
  const [emergencyProtocols] = useState([
    {
      id: 1,
      type: 'fire',
      title: 'Fire Emergency Protocol',
      steps: [
        'Activate fire alarm system',
        'Evacuate all personnel from affected area',
        'Contact fire department (911)',
        'Deploy security team to guide evacuation',
        'Ensure all exits are accessible',
      ],
    },
    {
      id: 2,
      type: 'smoke',
      title: 'Smoke Detection Protocol',
      steps: [
        'Investigate source of smoke',
        'Prepare for potential evacuation',
        'Monitor air quality',
        'Contact fire department if escalates',
        'Ensure ventilation systems are working',
      ],
    },
    {
      id: 3,
      type: 'violence',
      title: 'Violence Detection Protocol',
      steps: [
        'Alert security team immediately',
        'Contact law enforcement',
        'Secure the area',
        'Evacuate civilians if necessary',
        'Monitor situation remotely',
      ],
    },
    {
      id: 4,
      type: 'medical',
      title: 'Medical Emergency Protocol',
      steps: [
        'Assess the situation and ensure scene safety',
        'Call emergency medical services (911)',
        'Provide first aid if trained',
        'Clear area for emergency responders',
        'Document incident details',
      ],
    },
    {
      id: 5,
      type: 'security',
      title: 'Security Threat Protocol',
      steps: [
        'Activate security alert system',
        'Lock down affected areas',
        'Contact law enforcement',
        'Evacuate if necessary',
        'Monitor all access points',
      ],
    },
  ]);

  // Which protocol is expanded inline (for "View All Steps")
  const [expandedProtocolId, setExpandedProtocolId] = useState(null);

  // Protocol dialog (via info icon)
  const [openProtocol, setOpenProtocol] = useState(null);

  // Last refresh timestamp
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const handleOpenProtocol = (p) => setOpenProtocol(p);
  const handleCloseProtocol = () => setOpenProtocol(null);

  // Get emergency type data with database fallback
  const getEmergencyTypeData = (type) => {
    // Try to find in database types first
    const dbType = emergencyTypes.find((t) => t.value === type);
    if (dbType) return dbType;
    
    // Fallback to hardcoded types
    const fallbackTypes = [
      { value: 'fire', label: 'Fire Emergency', icon: 'LocalFireDepartment', color: '#ef4444' },
      { value: 'smoke', label: 'Smoke Detection', icon: 'Smoke', color: '#6b7280' },
      { value: 'violence', label: 'Violence Detection', icon: 'Security', color: '#dc2626' },
      { value: 'medical', label: 'Medical Emergency', icon: 'MedicalServices', color: '#10b981' },
      { value: 'security', label: 'Security Threat', icon: 'Warning', color: '#f59e0b' },
      { value: 'other', label: 'Other Emergency', icon: 'Warning', color: '#6366f1' },
    ];
    
    return fallbackTypes.find((t) => t.value === type) || fallbackTypes[fallbackTypes.length - 1];
  };

  // Format timestamp for display
  const formatTimestamp = (date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Manual refresh handler
  const handleManualRefresh = () => {
    refreshActiveEmergencies();
    setLastRefresh(new Date());
  };

  // Update emergency status in database
  const updateEmergencyStatusHandler = async (emergencyId, newStatus, responders = []) => {
    try {
      await updateEmergencyStatus(emergencyId, {
        status: newStatus,
        responders: responders
      });
      
      console.log(`Emergency status updated to: ${newStatus}`);
    } catch (error) {
      console.error('Error updating emergency status:', error);
      console.error('Failed to update emergency status.');
    }
  };

  // Resolve emergency
  const resolveEmergency = (emergencyId) => {
    updateEmergencyStatusHandler(emergencyId, 'resolved');
  };

  // Acknowledge emergency
  const acknowledgeEmergency = (emergencyId) => {
    updateEmergencyStatusHandler(emergencyId, 'acknowledged', ['Security Team']);
  };

  // Styles
  const paperSx = {
    p: 3,
    borderRadius: 3,
    background: `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.92)} 0%, ${alpha(theme.palette.background.paper, 0.86)} 100%)`,
    border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
    boxShadow: `0 12px 30px ${alpha(theme.palette.common.black, 0.18)}`,
  };

  return (
    <Box m="20px">
      <Header 
        title="EMERGENCY SYSTEM" 
        subtitle="Emergency Response & Database Integration - Live Updates" 
      />

      {/* Loading State */}
      {loading && (
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <CircularProgress size={60} />
          <Typography variant="h6" ml={2}>Loading emergency data...</Typography>
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          <Typography variant="h6" fontWeight={600}>Database Connection Error</Typography>
          <Typography variant="body2">{error}</Typography>
          <Button 
            variant="outlined" 
            startIcon={<Refresh />} 
            onClick={handleManualRefresh}
            sx={{ mt: 1 }}
          >
            Retry Connection
          </Button>
        </Alert>
      )}

      {/* Statistics Overview */}
      {statistics && (
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ ...paperSx, textAlign: 'center', bgcolor: alpha('#ef4444', 0.1) }}>
              <Typography variant="h3" color="#ef4444" fontWeight={800}>
                {statistics.overview?.active_count || 0}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">Active Emergencies</Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ ...paperSx, textAlign: 'center', bgcolor: alpha('#10b981', 0.1) }}>
              <Typography variant="h3" color="#10b981" fontWeight={800}>
                {statistics.overview?.resolved_count || 0}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">Resolved Today</Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ ...paperSx, textAlign: 'center', bgcolor: alpha('#f59e0b', 0.1) }}>
              <Typography variant="h3" color="#f59e0b" fontWeight={800}>
                {statistics.overview?.critical_count || 0}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">Critical Level</Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ ...paperSx, textAlign: 'center', bgcolor: alpha('#6366f1', 0.1) }}>
              <Typography variant="h3" color="#6366f1" fontWeight={800}>
                {Math.round(statistics.overview?.avg_response_time_minutes || 0)}m
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">Avg Response Time</Typography>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Alert bar for active emergencies */}
      {activeEmergencies.some((e) => e.status === 'active') && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: 2,
            background: `linear-gradient(90deg, ${alpha('#ef4444', 0.15)} 0%, ${alpha('#ef4444', 0.08)} 100%)`,
            '& .MuiAlert-message': { width: '100%' },
          }}
        >
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h6" fontWeight={800} gutterBottom>
                🚨 LIVE EMERGENCY DETECTED — Immediate Response Required
              </Typography>
              <Typography variant="body2">
                {activeEmergencies.filter((e) => e.status === 'active').length} active emergency(ies) from AI detection system
              </Typography>
            </Box>
            <Badge 
              badgeContent={activeEmergencies.filter((e) => e.status === 'active').length} 
              color="error"
              sx={{ mr: 2 }}
            >
              <Warning fontSize="large" />
            </Badge>
          </Box>
        </Alert>
      )}

      {/* AI Detection Stream */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12}>
          <FireDetectionStream />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        {/* Active Emergencies */}
        <Grid item xs={12} md={6}>
          <Paper sx={paperSx}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight={800} display="flex" alignItems="center" gap={1}>
                <Warning sx={{ color: '#ef4444' }} /> Active Emergencies 
                <Badge badgeContent={activeEmergencies.filter((e) => e.status === 'active').length} color="error" />
              </Typography>
              <IconButton onClick={handleManualRefresh} title="Refresh">
                <Refresh />
              </IconButton>
            </Box>
            
            {/* Last refresh timestamp */}
            <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
              Last refreshed: {formatTimestamp(lastRefresh)}
            </Typography>

            {activeEmergencies.filter((e) => e.status === 'active').length === 0 ? (
              <Alert severity="success" sx={{ borderRadius: 2 }}>
                ✅ No active emergencies. All systems normal.
                {statistics && (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Total emergencies today: {statistics.overview?.today_count || 0}
                  </Typography>
                )}
              </Alert>
            ) : (
              activeEmergencies
                .filter((e) => e.status === 'active')
                .map((emergency) => {
                  const typeData = getEmergencyTypeData(emergency.type);
                  return (
                    <Card
                      key={emergency.emergencyId || emergency.id}
                      sx={{
                        mb: 2,
                        borderRadius: 2,
                        border: `1px solid ${alpha(typeData.color, 0.5)}`,
                        background: `linear-gradient(180deg, ${alpha(typeData.color, 0.08)} 0%, ${alpha(typeData.color, 0.04)} 100%)`,
                      }}
                    >
                      <CardContent>
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Box sx={{ color: typeData.color }}>
                              {typeData.icon === 'LocalFireDepartment' && <LocalFireDepartment />}
                              {typeData.icon === 'MedicalServices' && <MedicalServices />}
                              {typeData.icon === 'Security' && <SecurityIcon />}
                              {typeData.icon === 'Warning' && <Warning />}
                              {!['LocalFireDepartment', 'MedicalServices', 'Security', 'Warning'].includes(typeData.icon) && <Warning />}
                            </Box>
                            <Typography variant="subtitle1" fontWeight={800}>
                              {emergency.title || typeData.label}
                            </Typography>
                            {emergency.confidence && (
                              <Chip 
                                label={`${Math.round(emergency.confidence * 100)}% confidence`} 
                                size="small" 
                                sx={{ bgcolor: alpha('#2196f3', 0.1), color: '#2196f3' }}
                              />
                            )}
                          </Box>
                          <Box display="flex" gap={1}>
                            <Chip 
                              label={`${emergency.severity?.toUpperCase() || 'HIGH'}`} 
                              size="small" 
                              sx={{ 
                                bgcolor: emergency.severity === 'critical' ? '#ef4444' : 
                                        emergency.severity === 'high' ? '#f59e0b' : '#10b981', 
                                color: '#fff', 
                                fontWeight: 700 
                              }} 
                            />
                            {emergency.telegramSent && (
                              <Chip 
                                label="📱 Telegram Sent" 
                                size="small" 
                                sx={{ bgcolor: alpha('#10b981', 0.1), color: '#10b981' }}
                              />
                            )}
                          </Box>
                        </Box>

                        <Typography variant="body1" fontWeight={600} mb={1}>
                          {emergency.description}
                        </Typography>
                        
                        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                          <LocationOn sx={{ fontSize: 18, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {emergency.location}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                          <AccessTime sx={{ fontSize: 18, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            Detected at {emergency.time} 
                            {emergency.detectedAt && (
                              <span> ({new Date(emergency.detectedAt).toLocaleDateString()})</span>
                            )}
                          </Typography>
                        </Box>

                        <Box display="flex" justifyContent="space-between" alignItems="center" gap={1}>
                          <Box display="flex" flexWrap="wrap" gap={1}>
                            {emergency.responders && emergency.responders.length > 0 ? (
                              emergency.responders.map((r, i) => (
                                <Chip key={i} label={r} size="small" variant="outlined" />
                              ))
                            ) : (
                              <Chip label="No responders assigned" size="small" sx={{ opacity: 0.6 }} />
                            )}
                          </Box>
                          <Box display="flex" gap={1}>
                            {emergency.status === 'active' && (
                              <Button 
                                variant="outlined" 
                                size="small" 
                                startIcon={<CheckCircle />} 
                                onClick={() => acknowledgeEmergency(emergency.emergencyId)}
                                sx={{ color: '#f59e0b', borderColor: '#f59e0b' }}
                              >
                                Acknowledge
                              </Button>
                            )}
                            <Button 
                              variant="contained" 
                              size="small" 
                              startIcon={<Stop />} 
                              onClick={() => resolveEmergency(emergency.emergencyId)}
                              sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#0ea66e' } }}
                            >
                              Resolve
                            </Button>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })
            )}
          </Paper>
        </Grid>

        {/* Emergency Protocols */}
        <Grid item xs={12} md={6}>
          <Paper sx={paperSx}>
            <Typography variant="h6" fontWeight={800} mb={2} display="flex" alignItems="center" gap={1}>
              <Assignment sx={{ color: theme.palette.secondary.main }} /> Emergency Protocols
            </Typography>

            {emergencyProtocols.map((protocol) => {
              const typeData = getEmergencyTypeData(protocol.type);
              const IconComponent = typeData.icon;
              const expanded = expandedProtocolId === protocol.id;

              return (
                <Card key={protocol.id} sx={{ mb: 2, borderRadius: 2, border: `1px solid ${alpha(typeData.color, 0.3)}` }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <IconComponent sx={{ color: typeData.color }} />
                        <Typography variant="subtitle1" fontWeight={800}>{protocol.title}</Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Tooltip title="View protocol steps in dialog">
                          <IconButton size="small" onClick={() => handleOpenProtocol(protocol)}>
                            <InfoOutlined />
                          </IconButton>
                        </Tooltip>
                        <Button size="small" variant={expanded ? 'outlined' : 'contained'} onClick={() => setExpandedProtocolId(expanded ? null : protocol.id)} sx={{ borderRadius: 2 }}>
                          {expanded ? 'Hide Steps' : 'View All Steps'}
                        </Button>
                      </Box>
                    </Box>

                    {/* Steps are hidden by default; only render inline when expanded */}
                    {expanded && (
                      <List dense>
                        {protocol.steps.map((step, index) => (
                          <ListItem key={index} sx={{ py: 0.5 }}>
                            <ListItemIcon sx={{ minWidth: 30 }}>
                              <Typography variant="caption" sx={{ width: 20, height: 20, borderRadius: '50%', backgroundColor: typeData.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 10 }}>
                                {index + 1}
                              </Typography>
                            </ListItemIcon>
                            <ListItemText primary={step} sx={{ '& .MuiListItemText-primary': { fontSize: 14 } }} />
                          </ListItem>
                        ))}
                      </List>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </Paper>
        </Grid>
      </Grid>

      {/* Protocol Steps Dialog (info icon) */}
      <Dialog open={!!openProtocol} onClose={handleCloseProtocol} maxWidth="sm" fullWidth>
        <DialogTitle>
          {openProtocol ? (
            <Box display="flex" alignItems="center" gap={1}>
              {(() => {
                const t = getEmergencyTypeData(openProtocol.type);
                const Ico = t.icon;
                return <Ico sx={{ color: t.color }} />;
              })()}
              <Typography variant="h6" fontWeight={800}>{openProtocol.title}</Typography>
            </Box>
          ) : (
            'Protocol'
          )}
        </DialogTitle>
        <DialogContent>
          {openProtocol && (
            <>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Follow the steps below in order.
              </Typography>
              <Stepper activeStep={-1} orientation="vertical" sx={{ mb: 1 }}>
                {openProtocol.steps.map((label, idx) => (
                  <Step key={idx}>
                    <StepLabel>
                      <Typography variant="body2">{idx + 1}. {label}</Typography>
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseProtocol}>Close</Button>
          <Button variant="contained" startIcon={<PlayArrow />} onClick={handleCloseProtocol}>Start Protocol</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EmergencySystem;
