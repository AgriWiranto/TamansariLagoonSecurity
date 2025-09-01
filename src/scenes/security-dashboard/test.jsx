import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  CircularProgress
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Header from '../../components/Header';
import { useEmergencyData } from '../../hooks/useEmergencyData';

const SecurityDashboardSimple = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);

  // Test emergency data hook
  const {
    activeEmergencies,
    loading: emergencyLoading,
    error: emergencyError,
    refreshActiveEmergencies
  } = useEmergencyData();

  useEffect(() => {
    console.log('SecurityDashboard mounted');
    console.log('Emergency data:', { activeEmergencies, emergencyLoading, emergencyError });
    setLoading(false);
  }, [activeEmergencies, emergencyLoading, emergencyError]);

  const handleRefresh = useCallback(() => {
    console.log('Refreshing emergency data...');
    refreshActiveEmergencies();
  }, [refreshActiveEmergencies]);

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
          <Typography ml={2}>Loading Security Dashboard...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Header 
        title="SECURITY DASHBOARD (TEST)" 
        subtitle="Simple version for debugging"
      />

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Emergency Data Status
            </Typography>
            
            <Box mb={2}>
              <Typography variant="body1">
                Loading: {emergencyLoading ? 'Yes' : 'No'}
              </Typography>
              <Typography variant="body1">
                Error: {emergencyError ? JSON.stringify(emergencyError) : 'None'}
              </Typography>
              <Typography variant="body1">
                Active Emergencies Count: {activeEmergencies.length}
              </Typography>
            </Box>

            <Button variant="contained" onClick={handleRefresh} disabled={emergencyLoading}>
              Refresh Emergency Data
            </Button>

            {activeEmergencies.length > 0 && (
              <Box mt={3}>
                <Typography variant="h6" gutterBottom>
                  Emergency List:
                </Typography>
                {activeEmergencies.map((emergency, index) => (
                  <Paper key={emergency.emergency_id || index} sx={{ p: 2, mb: 1 }}>
                    <Typography variant="body2">
                      ID: {emergency.emergency_id}
                    </Typography>
                    <Typography variant="body2">
                      Title: {emergency.title}
                    </Typography>
                    <Typography variant="body2">
                      Status: {emergency.status}
                    </Typography>
                    <Typography variant="body2">
                      Type: {emergency.type_code}
                    </Typography>
                  </Paper>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default SecurityDashboardSimple;
