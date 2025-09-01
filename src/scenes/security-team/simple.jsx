import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  useTheme,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Alert,
} from "@mui/material";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import { Refresh } from "@mui/icons-material";
import { securityTeamAPI } from "../../services/api";

const SecurityTeamSimple = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTeamData = async () => {
    console.log('🔄 Starting fetchTeamData...');
    setLoading(true);
    setError(null);
    try {
      console.log('📡 Making API call...');
      const teamResponse = await securityTeamAPI.getMembers();

      console.log('📊 Team Response:', teamResponse);

      const teamData = teamResponse.data?.data || teamResponse.data || [];
      
      console.log('👥 Team Data:', teamData);
      console.log('🔢 Number of team members:', teamData.length);

      setTeamMembers(teamData);
    } catch (err) {
      console.error('❌ Error in fetchTeamData:', err);
      setError(err?.response?.data?.message || err?.message || "Failed to load data");
    } finally {
      setLoading(false);
      console.log('✅ fetchTeamData completed');
    }
  };

  useEffect(() => {
    console.log('🚀 Component mounted, calling fetchTeamData...');
    fetchTeamData();
  }, []);

  return (
    <Box m="20px">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Header title="SECURITY TEAM (SIMPLE TABLE)" subtitle="Testing without DataGrid" />
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchTeamData}>
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Typography>Loading team members...</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Badge</TableCell>
                <TableCell>Position</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {teamMembers.map((member, index) => (
                <TableRow key={member.id || `member-${index}`}>
                  <TableCell>{member.id || 'N/A'}</TableCell>
                  <TableCell>{`${member.first_name || ''} ${member.last_name || ''}`}</TableCell>
                  <TableCell>{member.email || 'N/A'}</TableCell>
                  <TableCell>{member.badge_number || 'N/A'}</TableCell>
                  <TableCell>{member.position || 'N/A'}</TableCell>
                  <TableCell>{member.status || 'N/A'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      
      <Box mt={2}>
        <Typography variant="body2" color="textSecondary">
          Total Members: {teamMembers.length}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Loading: {loading ? 'Yes' : 'No'}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Error: {error || 'None'}
        </Typography>
      </Box>
    </Box>
  );
};

export default SecurityTeamSimple;
