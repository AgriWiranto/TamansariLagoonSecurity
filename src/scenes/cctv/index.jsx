import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  IconButton,
  Switch,
  FormControlLabel,
  Snackbar,
  Alert,
  useTheme,
  Tooltip,
  Fab
} from '@mui/material';
import {
  Videocam,
  VideocamOff,
  Add,
  Edit,
  Delete,
  Refresh,
  Settings,
  Security,
  LocationOn,
  SignalWifiStatusbar4Bar,
  Warning
} from '@mui/icons-material';
import Header from '../../components/Header';
import { tokens } from '../../theme';
import axios from 'axios';

const CCTV = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  
  const [cameras, setCameras] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  const [newCamera, setNewCamera] = useState({
    name: '',
    location: '',
    ip_address: '',
    rtsp_url: '',
    status: 'active',
    resolution: '1920x1080',
    motion_detection: false,
    notes: ''
  });

  useEffect(() => {
    fetchCameras();
  }, []);

  const fetchCameras = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/cctv', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setCameras(response.data.data || response.data || []);
      
      // Calculate stats
      const cameraList = response.data.data || response.data || [];
      setStats({
        total: cameraList.length,
        active: cameraList.filter(c => c.status === 'online').length,
        inactive: cameraList.filter(c => c.status === 'offline').length,
        maintenance: cameraList.filter(c => c.status === 'maintenance').length
      });
    } catch (error) {
      console.error('Error fetching cameras:', error);
      setSnackbar({ 
        open: true, 
        message: 'Failed to fetch camera data', 
        severity: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCamera = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/cctv', newCamera, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setAddDialogOpen(false);
      setNewCamera({
        name: '',
        location: '',
        ip_address: '',
        rtsp_url: '',
        status: 'active',
        resolution: '1920x1080',
        motion_detection: false,
        notes: ''
      });
      fetchCameras();
      setSnackbar({ open: true, message: 'Camera added successfully', severity: 'success' });
    } catch (error) {
      console.error('Error adding camera:', error);
      setSnackbar({ open: true, message: 'Failed to add camera', severity: 'error' });
    }
  };

  const handleEditCamera = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/cctv/${selectedCamera.id}`, selectedCamera, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setEditDialogOpen(false);
      setSelectedCamera(null);
      fetchCameras();
      setSnackbar({ open: true, message: 'Camera updated successfully', severity: 'success' });
    } catch (error) {
      console.error('Error updating camera:', error);
      setSnackbar({ open: true, message: 'Failed to update camera', severity: 'error' });
    }
  };

  const handleDeleteCamera = async (cameraId) => {
    if (window.confirm('Are you sure you want to delete this camera?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/cctv/${cameraId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        fetchCameras();
        setSnackbar({ open: true, message: 'Camera deleted successfully', severity: 'success' });
      } catch (error) {
        console.error('Error deleting camera:', error);
        setSnackbar({ open: true, message: 'Failed to delete camera', severity: 'error' });
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return colors.greenAccent[600];
      case 'inactive': return colors.redAccent[600];
      case 'maintenance': return colors.yellow[600];
      default: return colors.grey[600];
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <Videocam />;
      case 'inactive': return <VideocamOff />;
      case 'maintenance': return <Settings />;
      default: return <Warning />;
    }
  };

  return (
    <Box m="20px">
      <Header title="CCTV MANAGEMENT" subtitle="Monitor and manage security cameras" />
      
      {/* Statistics Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {stats.total || 0}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Total Cameras
                  </Typography>
                </Box>
                <Security sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {stats.active || 0}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Active Cameras
                  </Typography>
                </Box>
                <Videocam sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {stats.inactive || 0}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Offline Cameras
                  </Typography>
                </Box>
                <VideocamOff sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {stats.maintenance || 0}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Maintenance
                  </Typography>
                </Box>
                <Settings sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Camera Management */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight="bold">
          Camera List
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchCameras}
            sx={{ mr: 1 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setAddDialogOpen(true)}
            sx={{ 
              backgroundColor: colors.blueAccent[600],
              '&:hover': { backgroundColor: colors.blueAccent[700] }
            }}
          >
            Add Camera
          </Button>
        </Box>
      </Box>

      {/* Camera Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: colors.blueAccent[700] }}>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Location</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>IP Address</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Resolution</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cameras.map((camera) => (
              <TableRow key={camera.id} hover>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    {getStatusIcon(camera.status)}
                    <Typography variant="body1" fontWeight="600" ml={1}>
                      {camera.name}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <LocationOn fontSize="small" />
                    <Typography variant="body2" ml={1}>
                      {camera.location}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <SignalWifiStatusbar4Bar fontSize="small" />
                    <Typography variant="body2" ml={1}>
                      {camera.ip_address}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{camera.resolution}</TableCell>
                <TableCell>
                  <Chip
                    label={camera.status.toUpperCase()}
                    size="small"
                    sx={{
                      backgroundColor: getStatusColor(camera.status),
                      color: 'white',
                      fontWeight: 'bold'
                    }}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="Edit Camera">
                    <IconButton
                      onClick={() => {
                        setSelectedCamera(camera);
                        setEditDialogOpen(true);
                      }}
                      sx={{ color: colors.blueAccent[600] }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete Camera">
                    <IconButton
                      onClick={() => handleDeleteCamera(camera.id)}
                      sx={{ color: colors.redAccent[600] }}
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {cameras.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography variant="body1" color="textSecondary">
                    No cameras found. Add your first camera to get started.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add Camera Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Camera</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Camera Name"
                value={newCamera.name}
                onChange={(e) => setNewCamera({ ...newCamera, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Location"
                value={newCamera.location}
                onChange={(e) => setNewCamera({ ...newCamera, location: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="IP Address"
                value={newCamera.ip_address}
                onChange={(e) => setNewCamera({ ...newCamera, ip_address: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Resolution"
                value={newCamera.resolution}
                onChange={(e) => setNewCamera({ ...newCamera, resolution: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="RTSP URL"
                value={newCamera.rtsp_url}
                onChange={(e) => setNewCamera({ ...newCamera, rtsp_url: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Status"
                value={newCamera.status}
                onChange={(e) => setNewCamera({ ...newCamera, status: e.target.value })}
                SelectProps={{ native: true }}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="maintenance">Maintenance</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={newCamera.motion_detection}
                    onChange={(e) => setNewCamera({ ...newCamera, motion_detection: e.target.checked })}
                  />
                }
                label="Motion Detection"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Notes"
                value={newCamera.notes}
                onChange={(e) => setNewCamera({ ...newCamera, notes: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleAddCamera}
            variant="contained"
            disabled={!newCamera.name || !newCamera.location}
          >
            Add Camera
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Camera Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Camera</DialogTitle>
        <DialogContent>
          {selectedCamera && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Camera Name"
                  value={selectedCamera.name || ''}
                  onChange={(e) => setSelectedCamera({ ...selectedCamera, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Location"
                  value={selectedCamera.location || ''}
                  onChange={(e) => setSelectedCamera({ ...selectedCamera, location: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="IP Address"
                  value={selectedCamera.ip_address || ''}
                  onChange={(e) => setSelectedCamera({ ...selectedCamera, ip_address: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Resolution"
                  value={selectedCamera.resolution || ''}
                  onChange={(e) => setSelectedCamera({ ...selectedCamera, resolution: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="RTSP URL"
                  value={selectedCamera.rtsp_url || ''}
                  onChange={(e) => setSelectedCamera({ ...selectedCamera, rtsp_url: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Status"
                  value={selectedCamera.status || 'active'}
                  onChange={(e) => setSelectedCamera({ ...selectedCamera, status: e.target.value })}
                  SelectProps={{ native: true }}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="maintenance">Maintenance</option>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={selectedCamera.motion_detection}
                      onChange={(e) => setSelectedCamera({ ...selectedCamera, motion_detection: e.target.checked })}
                    />
                  }
                  label="Motion Detection"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Notes"
                  value={selectedCamera.notes || ''}
                  onChange={(e) => setSelectedCamera({ ...selectedCamera, notes: e.target.value })}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleEditCamera}
            variant="contained"
            disabled={!selectedCamera?.name || !selectedCamera?.location}
          >
            Update Camera
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CCTV;
