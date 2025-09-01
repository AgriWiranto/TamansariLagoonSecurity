import React, { useState } from 'react';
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
  TextField,
  MenuItem
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { 
  Badge, 
  Lock, 
  LockOpen,
  AccessTime, 
  LocationOn,
  Add,
  Search,
  Warning,
  CheckCircle
} from '@mui/icons-material';
import Header from '../../components/Header';

const AccessControl = () => {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const [accessLogs] = useState([
    { 
      id: 1, 
      employeeId: 'SEC001', 
      name: 'John Smith', 
      department: 'Security',
      accessPoint: 'Main Gate', 
      time: '08:30 AM', 
      date: '2025-07-11',
      status: 'granted',
      cardId: 'CARD-12345'
    },
    { 
      id: 2, 
      employeeId: 'HR002', 
      name: 'Sarah Johnson', 
      department: 'HR',
      accessPoint: 'Building A - Floor 3', 
      time: '09:15 AM', 
      date: '2025-07-11',
      status: 'denied',
      cardId: 'CARD-67890'
    },
    { 
      id: 3, 
      employeeId: 'IT003', 
      name: 'Mike Chen', 
      department: 'IT',
      accessPoint: 'Server Room', 
      time: '10:45 AM', 
      date: '2025-07-11',
      status: 'granted',
      cardId: 'CARD-11111'
    },
    { 
      id: 4, 
      employeeId: 'MNG004', 
      name: 'Lisa Anderson', 
      department: 'Management',
      accessPoint: 'Executive Floor', 
      time: '11:20 AM', 
      date: '2025-07-11',
      status: 'granted',
      cardId: 'CARD-22222'
    }
  ]);

  const [accessPoints] = useState([
    { id: 1, name: 'Main Gate', status: 'active', location: 'Ground Floor', lastAccess: '5 min ago' },
    { id: 2, name: 'Building A - Floor 3', status: 'active', location: 'Floor 3', lastAccess: '12 min ago' },
    { id: 3, name: 'Server Room', status: 'maintenance', location: 'Basement', lastAccess: '2 hours ago' },
    { id: 4, name: 'Executive Floor', status: 'active', location: 'Floor 10', lastAccess: '8 min ago' },
    { id: 5, name: 'Parking Garage', status: 'active', location: 'Underground', lastAccess: '3 min ago' }
  ]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'granted':
        return '#51cf66';
      case 'denied':
        return '#ff6b6b';
      case 'active':
        return '#51cf66';
      case 'maintenance':
        return '#ffd93d';
      default:
        return '#6c757d';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'granted':
        return <LockOpen sx={{ fontSize: 16 }} />;
      case 'denied':
        return <Lock sx={{ fontSize: 16 }} />;
      case 'active':
        return <CheckCircle sx={{ fontSize: 16 }} />;
      case 'maintenance':
        return <Warning sx={{ fontSize: 16 }} />;
      default:
        return <Lock sx={{ fontSize: 16 }} />;
    }
  };

  const filteredLogs = accessLogs.filter(log => {
    const matchesSearch = log.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.accessPoint.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || log.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <Box m="20px">
      <Header 
        title="ACCESS CONTROL" 
        subtitle="Building Access Management & Monitoring" 
      />

      {/* Quick Stats */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #51cf66 0%, #40c057 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {accessLogs.filter(log => log.status === 'granted').length}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Access Granted Today
                  </Typography>
                </Box>
                <LockOpen sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {accessLogs.filter(log => log.status === 'denied').length}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Access Denied Today
                  </Typography>
                </Box>
                <Lock sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: '12px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h4" fontWeight="600">
                    {accessPoints.filter(point => point.status === 'active').length}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Active Access Points
                  </Typography>
                </Box>
                <LocationOn sx={{ color: 'white', fontSize: 40 }} />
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
                    {accessLogs.length}
                  </Typography>
                  <Typography color="white" variant="body2" opacity={0.9}>
                    Total Attempts Today
                  </Typography>
                </Box>
                <Badge sx={{ color: 'white', fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Access Logs */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, backgroundColor: theme.palette.background.alt, borderRadius: '12px' }}>
            <Box display="flex" justifyContent="between" alignItems="center" mb={3}>
              <Typography variant="h5" fontWeight="600">
                Access Logs
              </Typography>
              <Box display="flex" gap={2}>
                <TextField
                  size="small"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: <Search sx={{ mr: 1, color: 'grey.500' }} />
                  }}
                />
                <TextField
                  select
                  size="small"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  sx={{ minWidth: 120 }}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="granted">Granted</MenuItem>
                  <MenuItem value="denied">Denied</MenuItem>
                </TextField>
              </Box>
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Employee</TableCell>
                    <TableCell>Access Point</TableCell>
                    <TableCell>Time</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Card ID</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredLogs.map((log) => (
                    <TableRow key={log.id} hover>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="600">
                            {log.name}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {log.employeeId} • {log.department}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {log.accessPoint}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <AccessTime sx={{ fontSize: 16, mr: 1, color: 'grey.500' }} />
                          <Typography variant="body2">
                            {log.time}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(log.status)}
                          label={log.status.toUpperCase()}
                          size="small"
                          sx={{
                            backgroundColor: getStatusColor(log.status) + '20',
                            color: getStatusColor(log.status),
                            fontWeight: 600
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" sx={{ 
                          fontFamily: 'monospace',
                          backgroundColor: theme.palette.background.paper,
                          px: 1,
                          py: 0.5,
                          borderRadius: 1
                        }}>
                          {log.cardId}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Access Points Status */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, backgroundColor: theme.palette.background.alt, borderRadius: '12px' }}>
            <Typography variant="h5" fontWeight="600" mb={3}>
              Access Points Status
            </Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              {accessPoints.map((point) => (
                <Card 
                  key={point.id} 
                  sx={{ 
                    borderRadius: '10px',
                    border: `2px solid ${getStatusColor(point.status)}20`,
                    backgroundColor: getStatusColor(point.status) + '10'
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box flex={1}>
                        <Typography variant="body1" fontWeight="600">
                          {point.name}
                        </Typography>
                        <Typography variant="caption" color="textSecondary" display="flex" alignItems="center">
                          <LocationOn sx={{ fontSize: 12, mr: 0.5 }} />
                          {point.location}
                        </Typography>
                        <Typography variant="caption" color="textSecondary" display="block">
                          Last access: {point.lastAccess}
                        </Typography>
                      </Box>
                      <Box display="flex" flexDirection="column" alignItems="center">
                        <Chip
                          icon={getStatusIcon(point.status)}
                          label={point.status.toUpperCase()}
                          size="small"
                          sx={{
                            backgroundColor: getStatusColor(point.status),
                            color: 'white',
                            fontWeight: 600,
                            fontSize: '10px'
                          }}
                        />
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
            
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Add />}
              sx={{ 
                mt: 2,
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 600
              }}
            >
              Add New Access Point
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AccessControl;
