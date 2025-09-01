import React, { useState, useEffect } from "react";
import { Box, Typography, Button } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "@mui/material/styles";
import Header from "../../components/Header";
import { securityTeamAPI } from "../../services/api";

const SecurityTeamDebugAPI = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [teamMembers, setTeamMembers] = useState([]);
  const [rawData, setRawData] = useState(null);
  const [error, setError] = useState(null);

  const fetchTeamData = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('🔍 Fetching team data...');
      const response = await securityTeamAPI.getMembers();
      
      console.log('📦 Raw Response:', response);
      console.log('📊 Response Data:', response.data);
      
      const teamData = response.data?.data || response.data || [];
      
      console.log('👥 Team Data Array:', teamData);
      console.log('📏 Array Length:', teamData.length);
      console.log('🏷️ Data Type:', typeof teamData);
      console.log('📋 Is Array:', Array.isArray(teamData));
      
      if (Array.isArray(teamData) && teamData.length > 0) {
        console.log('👤 First Member:', teamData[0]);
        console.log('🔑 First Member Keys:', Object.keys(teamData[0]));
        
        // Check each member for ID
        teamData.forEach((member, index) => {
          console.log(`👤 Member ${index}:`, {
            id: member.id,
            badge_number: member.badge_number,
            first_name: member.first_name,
            last_name: member.last_name
          });
        });
      }
      
      setRawData(response.data);
      setTeamMembers(teamData);
      
    } catch (err) {
      console.error('❌ Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, []);

  // Ultra simple columns
  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'first_name', headerName: 'First Name', width: 120 },
    { field: 'last_name', headerName: 'Last Name', width: 120 },
    { field: 'badge_number', headerName: 'Badge', width: 100 }
  ];

  // Ultra simple getRowId
  const getRowId = (row) => {
    console.log('🆔 getRowId called with:', row);
    const id = row.id || row.badge_number || `temp_${Math.random()}`;
    console.log('🆔 returning ID:', id);
    return id;
  };

  return (
    <Box m="20px">
      <Header title="SECURITY TEAM - API DEBUG" subtitle="Testing DataGrid with real API data" />
      
      <Button variant="contained" onClick={fetchTeamData} sx={{ mb: 2 }}>
        Refresh Data
      </Button>

      <Box mb={2}>
        <Typography variant="h6">Debug Info:</Typography>
        <Typography>Loading: {loading ? 'Yes' : 'No'}</Typography>
        <Typography>Error: {error || 'None'}</Typography>
        <Typography>Team Members Length: {teamMembers.length}</Typography>
        <Typography>Raw Data: {rawData ? 'Available' : 'None'}</Typography>
      </Box>

      {error && (
        <Box mb={2} p={2} bgcolor="error.main" color="error.contrastText">
          <Typography>Error: {error}</Typography>
        </Box>
      )}

      {teamMembers.length > 0 && (
        <Box mb={2}>
          <Typography variant="h6">Sample Data (First Member):</Typography>
          <pre style={{ fontSize: '12px', overflow: 'auto' }}>
            {JSON.stringify(teamMembers[0], null, 2)}
          </pre>
        </Box>
      )}
      
      <Box
        height="400px"
        sx={{
          "& .MuiDataGrid-root": {
            border: "none",
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
          },
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: theme.palette.background.alt,
            color: theme.palette.secondary[100],
            borderBottom: "none",
          },
        }}
      >
        {teamMembers.length > 0 ? (
          <DataGrid
            loading={loading}
            rows={teamMembers}
            columns={columns}
            getRowId={getRowId}
            autoHeight
            hideFooter
            disableRowSelectionOnClick
          />
        ) : (
          <Typography>No data to display</Typography>
        )}
      </Box>
    </Box>
  );
};

export default SecurityTeamDebugAPI;
