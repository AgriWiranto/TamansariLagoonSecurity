import React, { useState, useEffect, useCallback, memo } from 'react';
import './FireDetectionStream.css';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Alert,
  LinearProgress,
  Switch,
  FormControlLabel,
  Tooltip,
  useTheme,
  alpha
} from '@mui/material';
import {
  Videocam,
  VideocamOff,
  Refresh,
  Warning,
  LocalFireDepartment,
  Cloud,
  Speed,
  Visibility,
  VisibilityOff,
  Security
} from '@mui/icons-material';

const FireDetectionStream = memo(() => {
  const theme = useTheme();
  const [streamState, setStreamState] = useState({
    isActive: false,
    stats: {
      fire_count: 0,
      smoke_count: 0,
      last_detection: null,
      fps: 0,
      status: 'stopped'
    },
    error: null,
    lastUpdate: null
  });

  // Fetch detection stats from streaming server
  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5001/detection_stats');
      if (response.ok) {
        const stats = await response.json();
        setStreamState(prev => ({
          ...prev,
          stats,
          lastUpdate: new Date(),
          error: null
        }));
      } else {
        throw new Error('Stream server not responding');
      }
    } catch (error) {
      setStreamState(prev => ({
        ...prev,
        error: error.message,
        stats: { ...prev.stats, status: 'error' }
      }));
    }
  }, []);

  // Toggle stream visibility
  const toggleStream = useCallback(() => {
    setStreamState(prev => ({
      ...prev,
      isActive: !prev.isActive
    }));
  }, []);

  // Check server health
  const checkServerHealth = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5001/health');
      return response.ok;
    } catch {
      return false;
    }
  }, []);

  // Auto-fetch stats when stream is active (reduced frequency for stability)
  useEffect(() => {
    if (streamState.isActive) {
      const interval = setInterval(fetchStats, 3000); // Update every 3 seconds for stability
      return () => clearInterval(interval);
    }
  }, [streamState.isActive, fetchStats]);

  // Initial health check
  useEffect(() => {
    checkServerHealth().then(isHealthy => {
      if (isHealthy) {
        fetchStats();
      }
    });
  }, [checkServerHealth, fetchStats]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'running': return theme.palette.success.main;
      case 'starting': return theme.palette.warning.main;
      case 'error': return theme.palette.error.main;
      default: return theme.palette.grey[500];
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'running': return 'Active';
      case 'starting': return 'Starting';
      case 'error': return 'Error';
      default: return 'Stopped';
    }
  };

  return (
    <Paper sx={{ 
      p: 2, 
      borderRadius: 3,
      background: `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.95)} 0%, ${alpha(theme.palette.background.paper, 0.85)} 100%)`,
      border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
      boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.12)}`,
    }}>
      {/* Header */}
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <LocalFireDepartment sx={{ color: theme.palette.error.main, fontSize: 28 }} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={800} sx={{ 
            background: `linear-gradient(90deg, ${theme.palette.text.primary} 0%, ${alpha(theme.palette.text.primary, 0.6)} 100%)`, 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent',
            letterSpacing: '0.3px' 
          }}>
            Emergency Detection System
          </Typography>
        </Box>
        
        {/* Controls */}
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip 
            icon={<Speed />}
            label={`${streamState.stats.fps} FPS`}
            size="small"
            sx={{ 
              bgcolor: alpha(theme.palette.info.main, 0.15), 
              color: theme.palette.info.main,
              fontWeight: 700
            }}
          />
          <Chip 
            label={getStatusText(streamState.stats.status)}
            size="small"
            sx={{ 
              bgcolor: alpha(getStatusColor(streamState.stats.status), 0.15), 
              color: getStatusColor(streamState.stats.status),
              fontWeight: 700
            }}
          />
          <Tooltip title="Refresh Stats">
            <IconButton onClick={fetchStats} size="small">
              <Refresh />
            </IconButton>
          </Tooltip>
          <FormControlLabel
            control={
              <Switch 
                checked={streamState.isActive}
                onChange={toggleStream}
                color="primary"
              />
            }
            label={<Typography variant="caption">{streamState.isActive ? 'Hide' : 'Show'}</Typography>}
          />
        </Stack>
      </Stack>

      {/* Error Alert */}
      {streamState.error && (
        <Alert 
          severity="error" 
          sx={{ mb: 2, borderRadius: 2 }}
          action={
            <IconButton size="small" onClick={fetchStats}>
              <Refresh />
            </IconButton>
          }
        >
          Stream Error: {streamState.error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={6} sm={3}>
          <Card sx={{ 
            borderRadius: 2, 
            border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
            backgroundColor: alpha(theme.palette.error.main, 0.06)
          }}>
            <CardContent sx={{ p: 1.5, textAlign: 'center' }}>
              <LocalFireDepartment sx={{ color: theme.palette.error.main, mb: 0.5 }} />
              <Typography variant="h6" fontWeight={800} color={theme.palette.error.main}>
                {streamState.stats.fire_count}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Fire Detected
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={6} sm={3}>
          <Card sx={{ 
            borderRadius: 2, 
            border: `1px solid ${alpha(theme.palette.warning.main, 0.3)}`,
            backgroundColor: alpha(theme.palette.warning.main, 0.06)
          }}>
            <CardContent sx={{ p: 1.5, textAlign: 'center' }}>
              <Cloud sx={{ color: theme.palette.warning.main, mb: 0.5 }} />
              <Typography variant="h6" fontWeight={800} color={theme.palette.warning.main}>
                {streamState.stats.smoke_count}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Smoke Detected
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={6} sm={3}>
          <Card sx={{ 
            borderRadius: 2, 
            border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
            backgroundColor: alpha(theme.palette.error.main, 0.06)
          }}>
            <CardContent sx={{ p: 1.5, textAlign: 'center' }}>
              <Security sx={{ color: theme.palette.error.main, mb: 0.5 }} />
              <Typography variant="h6" fontWeight={800} color={theme.palette.error.main}>
                {streamState.stats.violence_count}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Violence Detected
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={3}>
          <Card sx={{ 
            borderRadius: 2, 
            border: `1px solid ${alpha(theme.palette.info.main, 0.3)}`,
            backgroundColor: alpha(theme.palette.info.main, 0.06)
          }}>
            <CardContent sx={{ p: 1.5 }}>
              <Typography variant="subtitle2" fontWeight={700} color={theme.palette.info.main}>
                Last Detection
              </Typography>
              {streamState.stats.last_detection ? (
                <Typography variant="body2" color="text.secondary">
                  {streamState.stats.last_detection.type} - {
                    new Date(streamState.stats.last_detection.timestamp * 1000).toLocaleTimeString()
                  }
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No detections yet
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Anti-Flicker Video Stream */}
      {streamState.isActive && (
        <Box sx={{ 
          position: 'relative',
          borderRadius: 2,
          overflow: 'hidden',
          backgroundColor: '#000',
          minHeight: 300
        }}>
          {streamState.stats.status === 'running' ? (
            <img
              src="http://localhost:5001/video_feed"
              alt="Emergency Detection Stream"
              style={{
                width: '100%',
                height: 'auto',
                maxHeight: '400px',
                objectFit: 'contain',
                imageRendering: 'crisp-edges',
                filter: 'none',
                transition: 'none',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'translate3d(0, 0, 0)',
                WebkitTransform: 'translate3d(0, 0, 0)',
                willChange: 'auto'
              }}
              onError={() => {
                setStreamState(prev => ({
                  ...prev,
                  error: 'Failed to load video stream'
                }));
              }}
              onLoad={() => {
                // Clear any previous errors when stream loads successfully
                setStreamState(prev => ({
                  ...prev,
                  error: null
                }));
              }}
            />
          ) : (
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: 300,
              flexDirection: 'column',
              color: 'white'
            }}>
              <VideocamOff sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" sx={{ opacity: 0.7 }}>
                {streamState.stats.status === 'error' ? 'Stream Error' : 'Stream Not Active'}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.5 }}>
                {streamState.stats.status === 'error' 
                  ? 'Check if streaming server is running'
                  : 'Toggle switch to start viewing'
                }
              </Typography>
            </Box>
          )}

          {/* Stream Overlay */}
          {streamState.isActive && (
            <Box sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              display: 'flex',
              gap: 1
            }}>
              <Chip 
                icon={<Videocam />}
                label="LIVE"
                size="small"
                sx={{ 
                  bgcolor: alpha(theme.palette.error.main, 0.9),
                  color: 'white',
                  fontWeight: 700,
                  animation: 'pulse 2s infinite'
                }}
              />
            </Box>
          )}
        </Box>
      )}

      {/* Last Update Info */}
      {streamState.lastUpdate && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          Last updated: {streamState.lastUpdate.toLocaleTimeString()}
        </Typography>
      )}
    </Paper>
  );
});

export default FireDetectionStream;
