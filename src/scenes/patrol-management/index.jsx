import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  CircularProgress
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  Schedule,
  Person,
  Add,
  PlayArrow,
  CheckCircle,
  Warning,
  Route,
  Timer
} from '@mui/icons-material';
import Header from '../../components/Header';
import { patrolAPI } from '../../services/api';

// Helper aman untuk parsing checkpoints
const toArray = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try { return JSON.parse(val); } catch { return []; }
  }
  return [];
};

const PatrolManagement = () => {
  const theme = useTheme();
  const [newPatrolDialogOpen, setNewPatrolDialogOpen] = useState(false);
  const [completedPatrolsDialogOpen, setCompletedPatrolsDialogOpen] = useState(false);
  const [patrolName, setPatrolName] = useState('');
  const [assignedOfficer, setAssignedOfficer] = useState('');
  const [patrolRoute, setPatrolRoute] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Data from API
  const [patrols, setPatrols] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [routes, setRoutes] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        let schedulesData = [];
        let officersData = [];
        let routesData = [];

        // --- Schedules ---
        try {
          const schedulesRes = await patrolAPI.getSchedules();
          schedulesData = schedulesRes?.data?.data || schedulesRes?.data || [];
        } catch (e) {
          console.error('❌ Failed to fetch schedules:', e);
          schedulesData = [{
            id: 1,
            route_name: 'Building Perimeter',
            first_name: 'John',
            last_name: 'Doe',
            officer_id: 1,
            route_id: 1,
            status: 'scheduled',
            scheduled_start: new Date().toISOString(),
            scheduled_end: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
            badge_number: 'SEC001',
            priority: 'high',
            notes: 'Regular patrol route',
            checkpoints: ['North Entrance', 'East Parking', 'South Exit', 'West Garden'],
          }];
        }

        // --- Officers ---
        try {
          const officersRes = await patrolAPI.getOfficers();
          officersData = officersRes?.data?.data || officersRes?.data || [];
        } catch (e) {
          console.error('❌ Failed to fetch officers:', e);
          officersData = [{
            id: 1,
            first_name: 'John',
            last_name: 'Doe',
            badge_number: 'SEC001',
            status: 'on_duty',
            position: 'Security Officer',
            department: 'Security',
            rank: 'Officer'
          }];
        }

        // --- Routes ---
        try {
          const routesRes = await patrolAPI.getRoutes();
          routesData = routesRes?.data?.data || routesRes?.data || [];
        } catch (e) {
          console.error('❌ Failed to fetch routes:', e);
          routesData = [{
            id: 1,
            route_name: 'Building Perimeter',
            description: 'Complete perimeter check',
            checkpoints: ['North Entrance', 'East Parking', 'South Exit', 'West Garden'],
          }];
        }

        // --- Processed ---
        const processedPatrols = (Array.isArray(schedulesData) ? schedulesData : []).map((s) => ({
          id: s.id,
          name: `${s.route_name} Patrol`,
          officer: `${s.first_name || ''} ${s.last_name || ''}`.trim(),
          officerId: s.officer_id,
          route: s.route_name,
          routeId: s.route_id,
          status: s.status || 'scheduled',
          startTime: s.scheduled_start
            ? new Date(s.scheduled_start).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            : 'N/A',
          endTime: s.scheduled_end
            ? new Date(s.scheduled_end).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            : 'N/A',
          progress: s.status === 'completed' ? 100 : s.status === 'in_progress' ? 50 : 0,
          checkpoints: toArray(s.checkpoints),
          completedCheckpoints: [],
          badge: s.badge_number,
          priority: s.priority || 'medium',
          notes: s.notes || ''
        }));

        const processedOfficers = (Array.isArray(officersData) ? officersData : []).map((o) => ({
          id: o.id,
          name: `${o.first_name || ''} ${o.last_name || ''}`.trim(),
          badge: o.badge_number,
          status: o.status,
          position: o.position,
          department: o.department,
          rank: o.rank
        }));

        const processedRoutes = (Array.isArray(routesData) ? routesData : []).map((r) => ({
          id: r.id,
          name: r.route_name,
          checkpoints: toArray(r.checkpoints),
          description: r.description || ''
        }));

        setPatrols(processedPatrols);
        setOfficers(processedOfficers);
        setRoutes(processedRoutes);
      } catch (err) {
        console.error('❌ Critical error in fetchData:', err);

        // Fallback komprehensif
        setPatrols([{
          id: 1,
          name: 'Building Perimeter Patrol',
          officer: 'John Doe',
          officerId: 1,
          route: 'Building Perimeter',
          routeId: 1,
          status: 'scheduled',
          startTime: '09:00',
          endTime: '11:00',
          progress: 0,
          checkpoints: ['North Entrance', 'East Parking', 'South Exit', 'West Garden'],
          completedCheckpoints: [],
          badge: 'SEC001',
          priority: 'high',
          notes: 'Regular patrol route'
        }]);
        setOfficers([{
          id: 1, name: 'John Doe', badge: 'SEC001', status: 'on_duty',
          position: 'Security Officer', department: 'Security', rank: 'Officer'
        }]);
        setRoutes([{
          id: 1, name: 'Building Perimeter',
          checkpoints: ['North Entrance', 'East Parking', 'South Exit', 'West Garden'],
          description: 'Complete perimeter check'
        }]);
        setError('Using offline data. Some features may be limited.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'in_progress': return '#51cf66';
      case 'scheduled':   return '#ffd93d';
      case 'completed':   return '#667eea';
      case 'missed':      return '#ff6b6b';
      default:            return '#6c757d';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'in_progress': return <PlayArrow sx={{ fontSize: 16 }} />;
      case 'scheduled':   return <Schedule sx={{ fontSize: 16 }} />;
      case 'completed':   return <CheckCircle sx={{ fontSize: 16 }} />;
      case 'missed':      return <Warning sx={{ fontSize: 16 }} />;
      default:            return <Timer sx={{ fontSize: 16 }} />;
    }
  };

  const handleCreatePatrol = async () => {
    try {
      const selectedOfficer = officers.find((o) => o.name === assignedOfficer);
      const selectedRoute = routes.find((r) => r.name === patrolRoute);

      if (!selectedOfficer || !selectedRoute) {
        alert('Please select valid officer and route');
        return;
      }

      const scheduleData = {
        route_id: selectedRoute.id,
        officer_id: selectedOfficer.id,
        scheduled_start: new Date(`${new Date().toDateString()} ${scheduleTime}`).toISOString(),
        scheduled_end: null, // Will be calculated by backend (1 hour after start)
        priority: 'medium',
        notes: `${patrolName} - Scheduled patrol`,
      };

      console.log('🚀 Frontend sending patrol data:', scheduleData);

      const response = await patrolAPI.createSchedule(scheduleData);

      if (response?.data?.success) {
        const schedulesRes = await patrolAPI.getSchedules();
        const schedules = schedulesRes?.data?.data || schedulesRes?.data || [];
        const processedPatrols = schedules.map((s) => ({
          id: s.id,
          name: `${s.route_name} Patrol`,
          officer: `${s.first_name || ''} ${s.last_name || ''}`.trim(),
          officerId: s.officer_id,
          route: s.route_name,
          routeId: s.route_id,
          status: s.status || 'scheduled',
          startTime: s.scheduled_start
            ? new Date(s.scheduled_start).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            : 'N/A',
          endTime: s.scheduled_end
            ? new Date(s.scheduled_end).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            : 'N/A',
          progress: s.status === 'completed' ? 100 : s.status === 'in_progress' ? 50 : 0,
          checkpoints: toArray(s.checkpoints),
          completedCheckpoints: [],
          badge: s.badge_number,
          priority: s.priority || 'medium',
          notes: s.notes || ''
        }));
        setPatrols(processedPatrols);

        // Reset form
        setNewPatrolDialogOpen(false);
        setPatrolName('');
        setAssignedOfficer('');
        setPatrolRoute('');
        setScheduleTime('');
      }
    } catch (error) {
      console.error('❌ Error creating patrol:', error);
      alert('Failed to create patrol schedule: ' + (error.response?.data?.message || error.message));
    }
  };

  const startPatrol = async (patrolId) => {
    try {
      await patrolAPI.updateScheduleStatus(patrolId, 'in_progress');
      setPatrols((prev) =>
        prev.map((p) => (p.id === patrolId ? { ...p, status: 'in_progress' } : p))
      );
    } catch (error) {
      console.error('❌ Error starting patrol:', error);
      alert('Failed to start patrol');
    }
  };

  const completePatrol = async (patrolId) => {
    try {
      await patrolAPI.updateScheduleStatus(patrolId, 'completed');
      setPatrols((prev) =>
        prev.map((p) => (p.id === patrolId ? { ...p, status: 'completed', progress: 100 } : p))
      );
    } catch (error) {
      console.error('❌ Error completing patrol:', error);
      alert('Failed to complete patrol');
    }
  };

  if (loading) {
    return (
      <Box m="20px">
        <Header title="PATROL MANAGEMENT" subtitle="Security Patrol Scheduling & Monitoring" />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ ml: 2 }}>Loading patrol data...</Typography>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box m="20px">
        <Header title="PATROL MANAGEMENT" subtitle="Security Patrol Scheduling & Monitoring" />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <Typography variant="h6" color="error">{error}</Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box m="20px">
      <Header title="PATROL MANAGEMENT" subtitle="Security Patrol Scheduling & Monitoring" />

      {/* Quick Stats */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #51cf66 0%, #40c057 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {patrols.filter(p => p.status === 'in_progress').length}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Active Patrols
                  </Typography>
                </Box>
                <PlayArrow sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #ffd93d 0%, #ff9f00 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {patrols.filter(p => p.status === 'scheduled').length}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Scheduled Patrols
                  </Typography>
                </Box>
                <Schedule sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            sx={{ 
              borderRadius: '12px', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              cursor: 'pointer',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'scale(1.02)'
              }
            }}
            onClick={() => setCompletedPatrolsDialogOpen(true)}
          >
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {patrols.filter(p => p.status === 'completed').length}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Completed Today
                  </Typography>
                </Box>
                <CheckCircle sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {officers.filter(o => o.status === 'on_duty').length}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Officers On Duty
                  </Typography>
                </Box>
                <Person sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Action Button */}
      <Box mb={3}>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setNewPatrolDialogOpen(true)}
          sx={{
            backgroundColor: theme.palette.primary.main,
            borderRadius: '12px',
            textTransform: 'none',
            fontSize: '16px',
            fontWeight: '600',
            px: 3,
            py: 1.5
          }}
        >
          Schedule New Patrol
        </Button>
      </Box>

      {/* Patrol Table */}
      <Paper sx={{ borderRadius: '16px', overflow: 'hidden' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: theme.palette.background.alt }}>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '14px' }}>PATROL</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '14px' }}>OFFICER</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '14px' }}>ROUTE</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '14px' }}>STATUS</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '14px' }}>START TIME</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '14px' }}>END TIME</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '14px' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {patrols.filter(patrol => patrol.status !== 'completed').map((patrol) => (
                <TableRow key={patrol.id} hover>
                  <TableCell>
                    <Box>
                      <Typography variant="body1" fontWeight="600">
                        {patrol.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Priority: {patrol.priority}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body1">
                        {patrol.officer}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {patrol.badge}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Route sx={{ mr: 1, fontSize: 18, color: theme.palette.text.secondary }} />
                      <Typography variant="body2">
                        {patrol.route}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={getStatusIcon(patrol.status)}
                      label={patrol.status.replace('_', ' ').toUpperCase()}
                      sx={{
                        backgroundColor: getStatusColor(patrol.status),
                        color: 'white',
                        fontWeight: '600',
                        fontSize: '12px',
                        textTransform: 'capitalize'
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {patrol.startTime}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {patrol.endTime}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={1}>
                      {patrol.status === 'scheduled' && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => startPatrol(patrol.id)}
                          sx={{ minWidth: 'auto', px: 2 }}
                        >
                          Start
                        </Button>
                      )}
                      {patrol.status === 'in_progress' && (
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => completePatrol(patrol.id)}
                          sx={{ minWidth: 'auto', px: 2 }}
                        >
                          Complete
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Create Patrol Dialog */}
      <Dialog
        open={newPatrolDialogOpen}
        onClose={() => setNewPatrolDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Schedule New Patrol</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={3} pt={1}>
            <TextField
              label="Patrol Name"
              value={patrolName}
              onChange={(e) => setPatrolName(e.target.value)}
              fullWidth
            />

            <FormControl fullWidth>
              <InputLabel>Assigned Officer</InputLabel>
              <Select
                value={assignedOfficer}
                onChange={(e) => setAssignedOfficer(e.target.value)}
                label="Assigned Officer"
              >
                {officers.filter(o => o.status === 'on_duty').map((officer) => (
                  <MenuItem key={officer.id} value={officer.name}>
                    {officer.name} ({officer.badge}) - {officer.position}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Patrol Route</InputLabel>
              <Select
                value={patrolRoute}
                onChange={(e) => setPatrolRoute(e.target.value)}
                label="Patrol Route"
              >
                {routes.map((route) => (
                  <MenuItem key={route.id} value={route.name}>
                    {route.name} - {route.description}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Schedule Time"
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewPatrolDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreatePatrol}
            disabled={!patrolName || !assignedOfficer || !patrolRoute || !scheduleTime}
          >
            Create Patrol
          </Button>
        </DialogActions>
      </Dialog>

      {/* Completed Patrols Dialog */}
      <Dialog 
        open={completedPatrolsDialogOpen} 
        onClose={() => setCompletedPatrolsDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <CheckCircle color="success" />
            <Typography variant="h6">Completed Patrols Today</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TableContainer component={Paper} sx={{ mt: 1 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: theme.palette.primary.main }}>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '14px', color: 'white' }}>PATROL NAME</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '14px', color: 'white' }}>OFFICER</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '14px', color: 'white' }}>ROUTE</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '14px', color: 'white' }}>SCHEDULED TIME</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '14px', color: 'white' }}>COMPLETED TIME</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', fontSize: '14px', color: 'white' }}>STATUS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {patrols.filter(patrol => patrol.status === 'completed').map((patrol) => (
                  <TableRow key={patrol.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body1" fontWeight="600">
                          {patrol.name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          ID: {patrol.id}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Person fontSize="small" />
                        <Typography variant="body2">
                          {patrol.assigned_officer || 'Unassigned'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Route fontSize="small" />
                        <Typography variant="body2">
                          {patrol.route_name || 'No route'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Schedule fontSize="small" />
                        <Typography variant="body2">
                          {new Date(patrol.scheduled_time).toLocaleString()}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Timer fontSize="small" />
                        <Typography variant="body2">
                          {patrol.actual_end ? new Date(patrol.actual_end).toLocaleString() : 'N/A'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label="COMPLETED"
                        size="small"
                        sx={{
                          backgroundColor: '#667eea',
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '11px'
                        }}
                        icon={<CheckCircle sx={{ fontSize: 16 }} />}
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {patrols.filter(patrol => patrol.status === 'completed').length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Box py={3}>
                        <Typography variant="body1" color="textSecondary">
                          No completed patrols today
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompletedPatrolsDialogOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PatrolManagement;
