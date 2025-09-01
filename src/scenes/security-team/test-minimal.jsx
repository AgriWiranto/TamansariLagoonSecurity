import React, { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useTheme } from "@mui/material/styles";
import Header from "../../components/Header";

const SecurityTeamTestMinimal = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);

  // Test dengan data yang sangat sederhana
  const testRows = [
    { id: 1, name: 'John Doe', position: 'Guard' },
    { id: 2, name: 'Jane Smith', position: 'Supervisor' },
    { id: 3, name: 'Bob Johnson', position: 'Guard' }
  ];

  const testColumns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Name', width: 150 },
    { field: 'position', headerName: 'Position', width: 150 }
  ];

  console.log('🧪 Test Rows:', testRows);
  console.log('🧪 Test Columns:', testColumns);

  return (
    <Box m="20px">
      <Header title="SECURITY TEAM - MINIMAL TEST" subtitle="Testing DataGrid with minimal data" />
      
      <Box
        m="40px 0 0 0"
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
          "& .MuiDataGrid-virtualScroller": {
            backgroundColor: theme.palette.primary.light,
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "none",
            backgroundColor: theme.palette.background.alt,
          },
        }}
      >
        <DataGrid
          loading={loading}
          rows={testRows}
          columns={testColumns}
          pageSize={5}
          rowsPerPageOptions={[5]}
          disableSelectionOnClick
        />
      </Box>

      <Box mt="20px">
        <Typography variant="h6">Debug Info:</Typography>
        <Typography>Rows count: {testRows.length}</Typography>
        <Typography>Columns count: {testColumns.length}</Typography>
        <Typography>First row ID: {testRows[0]?.id}</Typography>
      </Box>
    </Box>
  );
};

export default SecurityTeamTestMinimal;
