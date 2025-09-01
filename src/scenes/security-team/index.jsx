import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  useTheme,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert as MUIAlert,
  Stack,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  useMediaQuery,
  Toolbar,
  Paper,
  Fade,
  CircularProgress,
  Backdrop,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { tokens } from "../../theme";
import Header from "../../components/Header";
import {
  PersonAdd,
  Edit,
  Delete,
  Badge as BadgeIcon,
  Security,
  AdminPanelSettings,
  Shield,
  Refresh,
  Search,
  FilterList,
  Clear,
} from "@mui/icons-material";
import { securityTeamAPI } from "../../services/api";

/**
 * Why you saw 403
 * - Most common: missing/invalid token, cookie-based auth without withCredentials, or role/permission block.
 * What we changed
 * - Central axios instance with baseURL + withCredentials + Authorization interceptor
 * - Better error surfaces (show HTTP status & backend message) and a Retry button
 * - Graceful fallbacks so table doesn't break the layout
 * - getRowId() to avoid key issues if 'id' missing
 */

// Using centralized API (securityTeamAPI) from services/api.js

const SecurityTeam = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [teamMembers, setTeamMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [httpStatus, setHttpStatus] = useState(null);

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [newMember, setNewMember] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    badge_number: "",
    position: "",
    department: "",
    shift_type: "day",
    rank: "",
    experience_years: 0,
    emergency_contact: "",
    emergency_phone: "",
    hire_date: ""
  });

  const fetchTeamData = useCallback(async () => {
    console.log('🔄 Starting fetchTeamData...');
    setLoading(true);
    setError(null);
    setHttpStatus(null);
    try {
      console.log('📡 Making API calls...');
      const [teamResponse, statsResponse] = await Promise.all([
        securityTeamAPI.getMembers(),
        securityTeamAPI.getStats(),
      ]);

      console.log('📊 Team Response:', teamResponse);
      console.log('📈 Stats Response:', statsResponse);

      const teamData = teamResponse.data?.data || teamResponse.data || [];
      const statsData = statsResponse.data?.data || statsResponse.data || {};
      
      console.log('👥 Raw Team Data:', teamData);
      console.log('📊 Stats Data:', statsData);
      console.log('🔢 Number of team members:', teamData.length);

      // Minimal processing - just ensure data is array
      if (Array.isArray(teamData)) {
        console.log('✅ Team data is valid array');
        setTeamMembers(teamData);
        setFilteredMembers(teamData);
      } else {
        console.error('❌ Team data is not an array:', typeof teamData);
        setTeamMembers([]);
        setFilteredMembers([]);
      }
    } catch (err) {
      console.error('❌ Error in fetchTeamData:', err);
      console.error('📊 Error Response:', err?.response);
      console.error('📄 Error Data:', err?.response?.data);
      
      const status = err?.response?.status;
      setHttpStatus(status || null);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load data"
      );
    } finally {
      setLoading(false);
      console.log('✅ fetchTeamData completed');
    }
  }, []);

  useEffect(() => {
    console.log('🚀 Component mounted, calling fetchTeamData...');
    fetchTeamData();
  }, [fetchTeamData]);

  // Search and Filter Logic
  useEffect(() => {
    let filtered = teamMembers;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(member => 
        `${member.first_name} ${member.last_name}`.toLowerCase().includes(query) ||
        member.badge_number?.toLowerCase().includes(query) ||
        member.position?.toLowerCase().includes(query) ||
        member.department?.toLowerCase().includes(query)
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(member => member.status === statusFilter);
    }

    setFilteredMembers(filtered);
  }, [teamMembers, searchQuery, statusFilter]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
  };

  // Debug logging for state changes
  useEffect(() => {
    console.log('📊 State Update:', { 
      teamMembersLength: teamMembers.length, 
      loading, 
      error, 
      httpStatus 
    });
  }, [teamMembers, loading, error, httpStatus]);

  const handleStatusUpdate = useCallback(async (memberId, newStatus) => {
    try {
  await securityTeamAPI.updateStatus(memberId, newStatus);
      fetchTeamData();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to update member status"
      );
      setHttpStatus(err?.response?.status || null);
    }
  }, [fetchTeamData]);

  const handleAddMember = async () => {
    try {
      await securityTeamAPI.addMember(newMember);
      setAddDialogOpen(false);
      setNewMember({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        badge_number: "",
        position: "",
        department: "",
        shift_type: "day",
        rank: "",
        experience_years: 0,
        emergency_contact: "",
        emergency_phone: "",
        hire_date: ""
      });
      fetchTeamData();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to add member");
      setHttpStatus(err?.response?.status || null);
    }
  };

  const handleDeleteMember = useCallback(async (memberId) => {
    if (!window.confirm("Remove this team member?")) return;
    try {
  await securityTeamAPI.deleteMember(memberId);
      fetchTeamData();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to delete member");
      setHttpStatus(err?.response?.status || null);
    }
  }, [fetchTeamData]);

  const handleEditMember = async () => {
    try {
  await securityTeamAPI.updateMember(selectedMember.id, selectedMember);
      setEditDialogOpen(false);
      setSelectedMember(null);
      fetchTeamData();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update member");
      setHttpStatus(err?.response?.status || null);
    }
  };

  const statusChip = useCallback((status) => {
    const map = {
      on_duty: { bg: colors.greenAccent[600], cl: "#fff" },
      off_duty: { bg: colors.grey[600], cl: "#fff" },
      on_patrol: { bg: colors.blueAccent[600], cl: "#fff" },
      emergency: { bg: colors.redAccent[600], cl: "#fff" },
      sick_leave: { bg: colors.orangeAccent[600], cl: "#fff" },
    };
    const tone = map[status] || { bg: colors.grey[600], cl: "#fff" };
    return (
      <Chip
        label={(status || "-").replaceAll("_", " ")}
        sx={{ bgcolor: tone.bg, color: tone.cl, fontWeight: 700, textTransform: "capitalize" }}
      />
    );
  }, [colors]);

  // Simplified getRowId based on working debug version
  const getRowId = (row) => {
    return row.id || row.badge_number || `temp_${Math.random()}`;
  };

  const columns = useMemo(() => [
    { 
      field: "id", 
      headerName: "ID", 
      flex: 0.3,
      minWidth: 60,
      hide: isMobile 
    },
    { 
      field: "name", 
      headerName: "Name", 
      flex: 1.2,
      minWidth: 150,
      valueGetter: (params) => `${params.row.first_name} ${params.row.last_name}`,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" gap={1}>
          <Avatar 
            sx={{ 
              bgcolor: theme.palette.mode === 'dark' ? colors.blueAccent[600] : colors.blueAccent[500], 
              width: 32, 
              height: 32,
              fontSize: '0.75rem',
              color: '#ffffff'
            }}
          >
            {(params.row.first_name?.[0] || "N")}
            {(params.row.last_name?.[0] || "A")}
          </Avatar>
          <Box>
            <Typography 
              variant="body2" 
              fontWeight={600}
              sx={{ 
                color: theme.palette.mode === 'dark' ? colors.grey[100] : colors.grey[900] 
              }}
            >
              {params.row.first_name} {params.row.last_name}
            </Typography>
            <Typography 
              variant="caption" 
              sx={{ 
                color: theme.palette.mode === 'dark' ? colors.grey[400] : colors.grey[600] 
              }}
            >
              #{params.row.badge_number}
            </Typography>
          </Box>
        </Box>
      )
    },
    { 
      field: "position", 
      headerName: "Position", 
      flex: 0.8,
      minWidth: 120,
      hide: isMobile 
    },
    { 
      field: "department", 
      headerName: "Department", 
      flex: 0.8,
      minWidth: 120,
      hide: isTablet 
    },
    { 
      field: "shift_type", 
      headerName: "Shift", 
      flex: 0.5,
      minWidth: 80,
      hide: isMobile,
      renderCell: (params) => (
        <Chip 
          label={params.value || '-'} 
          size="small"
          sx={{ 
            bgcolor: theme.palette.mode === 'dark' ? colors.grey[700] : colors.grey[200], 
            color: theme.palette.mode === 'dark' ? colors.grey[100] : colors.grey[800],
            textTransform: 'capitalize'
          }}
        />
      )
    },
    { 
      field: "status", 
      headerName: "Status", 
      flex: 0.7,
      minWidth: 100,
      renderCell: (params) => (
        <Chip
          label={params.value === 'on_duty' ? 'On Duty' : 'Off Duty'}
          size="small"
          sx={{
            bgcolor: params.value === 'on_duty' ? colors.greenAccent[600] : colors.redAccent[600],
            color: 'white',
            fontWeight: 600,
            minWidth: 80
          }}
        />
      )
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.6,
      minWidth: 100,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Box display="flex" gap={0.5}>
          <IconButton 
            size="small" 
            onClick={() => { setSelectedMember(params.row); setEditDialogOpen(true); }} 
            sx={{ color: colors.blueAccent[400] }}
          >
            <Edit fontSize="small" />
          </IconButton>
          <IconButton 
            size="small" 
            onClick={() => handleDeleteMember(getRowId(params.row))} 
            sx={{ color: colors.redAccent[400] }}
          >
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ], [colors, handleDeleteMember, setSelectedMember, setEditDialogOpen, isMobile, isTablet]);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: '100%', overflow: 'hidden' }}>
      {/* Header Section */}
      <Box 
        display="flex" 
        flexDirection={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between" 
        alignItems={{ xs: 'stretch', sm: 'center' }}
        gap={2}
        mb={3}
      >
        <Header title="SECURITY TEAM" subtitle="Manage security personnel and assignments" />
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          spacing={1}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          <Button 
            variant="outlined" 
            startIcon={<Refresh />} 
            onClick={fetchTeamData}
            disabled={loading}
            fullWidth={isMobile}
          >
            Refresh
          </Button>
          <Button 
            variant="contained" 
            startIcon={<PersonAdd />} 
            onClick={() => setAddDialogOpen(true)} 
            fullWidth={isMobile}
            sx={{ 
              backgroundColor: colors.blueAccent[600], 
              '&:hover': { backgroundColor: colors.blueAccent[700] } 
            }}
          >
            Add Member
          </Button>
        </Stack>
      </Box>

      {/* Error Banner */}
      <Fade in={!!error}>
        <Box>
          {error && (
            <MUIAlert 
              severity={httpStatus === 403 ? "warning" : "error"} 
              sx={{ mb: 3, borderRadius: 2 }}
              onClose={() => setError(null)}
            >
              <Typography fontWeight={700} sx={{ mb: 0.5 }}>
                Error {httpStatus || ''}
              </Typography>
              <Typography variant="body2">{error}</Typography>
              {httpStatus === 403 && (
                <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                  Tips: pastikan token valid & punya role yang benar, backend mengizinkan header <code>Authorization</code>
                </Typography>
              )}
            </MUIAlert>
          )}
        </Box>
      </Fade>

      {/* Summary Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: colors.primary[400], borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold">{teamMembers.filter(m => m.status === 'on_duty').length}</Typography>
                  <Typography variant="body2" color={colors.grey[100]}>On Duty</Typography>
                </Box>
                <Security sx={{ fontSize: 40, color: colors.greenAccent[600] }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: colors.primary[400], borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold">{teamMembers.filter(m => m.status === 'on_patrol').length}</Typography>
                  <Typography variant="body2" color={colors.grey[100]}>On Patrol</Typography>
                </Box>
                <Shield sx={{ fontSize: 40, color: colors.blueAccent[600] }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: colors.primary[400], borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold">{teamMembers.filter(m => m.status === 'off_duty').length}</Typography>
                  <Typography variant="body2" color={colors.grey[100]}>Off Duty</Typography>
                </Box>
                <AdminPanelSettings sx={{ fontSize: 40, color: colors.grey[500] }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ backgroundColor: colors.primary[400], borderRadius: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" fontWeight="bold">{teamMembers.length}</Typography>
                  <Typography variant="body2" color={colors.grey[100]}>Total Team</Typography>
                </Box>
                <BadgeIcon sx={{ fontSize: 40, color: colors.blueAccent[600] }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Toolbar with Search and Filters */}
      <Paper 
        elevation={1} 
        sx={{ 
          mb: 3, 
          borderRadius: 2,
          bgcolor: theme.palette.mode === 'dark' ? colors.primary[400] : colors.grey[50],
          border: theme.palette.mode === 'light' ? `1px solid ${colors.grey[200]}` : 'none'
        }}
      >
        <Toolbar sx={{ 
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          py: { xs: 2, sm: 1 }
        }}>
          <TextField
            size="small"
            placeholder="Search by name, badge, position..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ 
              flex: 1,
              minWidth: { xs: '100%', sm: 200 },
              '& .MuiOutlinedInput-root': {
                backgroundColor: theme.palette.mode === 'dark' 
                  ? colors.primary[600] 
                  : '#ffffff', // Background putih untuk mode light
                border: theme.palette.mode === 'light' ? `1px solid ${colors.grey[300]}` : 'none',
                '&:hover': {
                  backgroundColor: theme.palette.mode === 'dark' 
                    ? colors.primary[500] 
                    : colors.grey[50], // Hover effect untuk mode light
                  borderColor: theme.palette.mode === 'light' ? colors.grey[400] : 'none'
                },
                '&.Mui-focused': {
                  backgroundColor: theme.palette.mode === 'dark' 
                    ? colors.primary[500] 
                    : '#ffffff',
                  borderColor: theme.palette.mode === 'light' ? colors.blueAccent[500] : 'none'
                }
              },
              '& .MuiInputBase-input': {
                color: theme.palette.mode === 'dark' ? colors.grey[100] : colors.grey[800]
              },
              '& .MuiInputBase-input::placeholder': {
                color: theme.palette.mode === 'dark' ? colors.grey[400] : colors.grey[500]
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: theme.palette.mode === 'dark' ? colors.grey[300] : colors.grey[500] }} />
                </InputAdornment>
              ),
            }}
          />
          
          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 } }}>
            <InputLabel sx={{ 
              color: theme.palette.mode === 'dark' ? colors.grey[300] : colors.grey[600] 
            }}>
              
            </InputLabel>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              label=""
              sx={{ 
                bgcolor: theme.palette.mode === 'dark' 
                  ? colors.primary[600] 
                  : '#ffffff', // Background putih untuk mode light
                border: theme.palette.mode === 'light' ? `1px solid ${colors.grey[300]}` : 'none',
                color: theme.palette.mode === 'dark' ? colors.grey[100] : colors.grey[800],
                '&:hover': {
                  bgcolor: theme.palette.mode === 'dark' 
                    ? colors.primary[500] 
                    : colors.grey[50],
                  borderColor: theme.palette.mode === 'light' ? colors.grey[400] : 'none'
                },
                '&.Mui-focused': {
                  borderColor: theme.palette.mode === 'light' ? colors.blueAccent[500] : 'none'
                },
                '& .MuiSelect-icon': {
                  color: theme.palette.mode === 'dark' ? colors.grey[300] : colors.grey[500]
                }
              }}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="on_duty">On Duty</MenuItem>
              <MenuItem value="off_duty">Off Duty</MenuItem>
              <MenuItem value="on_patrol">On Patrol</MenuItem>
              <MenuItem value="emergency">Emergency</MenuItem>
              <MenuItem value="sick_leave">Sick Leave</MenuItem>
            </Select>
          </FormControl>

          {(searchQuery || statusFilter !== "all") && (
            <Button
              size="small"
              startIcon={<Clear />}
              onClick={handleClearFilters}
              sx={{ 
                color: theme.palette.mode === 'dark' ? colors.grey[100] : colors.grey[700],
                '&:hover': {
                  bgcolor: theme.palette.mode === 'dark' ? colors.primary[300] : colors.grey[200]
                },
                minWidth: { xs: '100%', sm: 'auto' }
              }}
            >
              Clear
            </Button>
          )}

          <Typography 
            variant="body2" 
            sx={{ 
              ml: 'auto',
              color: theme.palette.mode === 'dark' ? colors.grey[300] : colors.grey[600]
            }}
          >
            {filteredMembers.length} of {teamMembers.length} members
          </Typography>
        </Toolbar>
      </Paper>

      {/* Data Table */}
      <Paper 
        elevation={2} 
        sx={{ 
          borderRadius: 3,
          overflow: 'hidden',
          position: 'relative',
          bgcolor: theme.palette.mode === 'dark' ? colors.primary[400] : '#ffffff',
          border: theme.palette.mode === 'light' ? `1px solid ${colors.grey[200]}` : 'none'
        }}
      >
        <Box 
          sx={{
            height: { xs: 400, sm: 500, md: 600 },
            width: '100%',
            "& .MuiDataGrid-root": { 
              border: "none",
              "& .MuiDataGrid-main": {
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: theme.palette.mode === 'dark' 
                    ? colors.blueAccent[700] 
                    : colors.grey[200], // Background lebih kontras untuk header di mode light
                  borderBottom: "none",
                  "& .MuiDataGrid-columnHeader": {
                    backgroundColor: theme.palette.mode === 'dark' 
                      ? colors.blueAccent[700] 
                      : colors.grey[200], // Konsisten dengan parent
                    "& .MuiDataGrid-columnHeaderTitle": {
                      color: theme.palette.mode === 'dark' 
                        ? colors.grey[100] 
                        : colors.grey[900], // Warna lebih gelap untuk header
                      fontWeight: 700, // Lebih tebal untuk header
                      fontSize: '0.875rem'
                    }
                  }
                },
                "& .MuiDataGrid-virtualScroller": {
                  backgroundColor: theme.palette.mode === 'dark' 
                    ? colors.primary[400] 
                    : '#ffffff',
                },
                "& .MuiDataGrid-cell": {
                  borderBottom: `1px solid ${theme.palette.mode === 'dark' ? colors.primary[200] : colors.grey[200]}`,
                  color: theme.palette.mode === 'dark' 
                    ? colors.grey[100] 
                    : colors.grey[900], // Warna lebih gelap untuk kontras lebih baik di mode light
                  fontSize: '0.875rem',
                  fontWeight: 500, // Menambah ketebalan font untuk keterbacaan lebih baik
                  "&:focus": {
                    outline: "none",
                  }
                },
                "& .MuiDataGrid-row": {
                  "&:hover": {
                    backgroundColor: theme.palette.mode === 'dark' 
                      ? colors.primary[300] 
                      : colors.grey[100], // Background lebih kontras saat hover di mode light
                  },
                  "&:hover .MuiDataGrid-cell": {
                    color: theme.palette.mode === 'dark' 
                      ? colors.grey[100] 
                      : colors.grey[900] // Pastikan teks tetap kontras saat hover
                  }
                }
              },
              "& .MuiDataGrid-footerContainer": {
                borderTop: "none",
                backgroundColor: theme.palette.mode === 'dark' 
                  ? colors.blueAccent[700] 
                  : colors.grey[200], // Konsisten dengan header
                "& .MuiTablePagination-root": {
                  color: theme.palette.mode === 'dark' 
                    ? colors.grey[100] 
                    : colors.grey[900], // Warna lebih gelap untuk pagination
                  "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
                    color: theme.palette.mode === 'dark' 
                      ? colors.grey[100] 
                      : colors.grey[800], // Warna yang lebih kontras untuk teks pagination
                    fontWeight: 500
                  },
                  "& .MuiIconButton-root": {
                    color: theme.palette.mode === 'dark' 
                      ? colors.grey[100] 
                      : colors.grey[800], // Warna lebih gelap untuk tombol pagination
                    "&:hover": {
                      backgroundColor: theme.palette.mode === 'dark' 
                        ? colors.primary[300] 
                        : colors.grey[200]
                    }
                  }
                }
              },
            }
          }}
        >
          {loading ? (
            <Backdrop open sx={{ position: 'absolute', zIndex: 1, bgcolor: 'rgba(0,0,0,0.1)' }}>
              <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
                <CircularProgress />
                <Typography>Loading team members...</Typography>
              </Box>
            </Backdrop>
          ) : filteredMembers.length === 0 && !error ? (
            <Box 
              display="flex" 
              flexDirection="column"
              justifyContent="center" 
              alignItems="center" 
              height="100%"
              gap={2}
            >
              <Security sx={{ 
                fontSize: 64, 
                color: theme.palette.mode === 'dark' ? colors.grey[500] : colors.grey[400] 
              }} />
              <Typography 
                variant="h6" 
                sx={{ 
                  color: theme.palette.mode === 'dark' ? colors.grey[300] : colors.grey[600] 
                }}
              >
                {teamMembers.length === 0 ? 'No team members found' : 'No members match your filters'}
              </Typography>
              {teamMembers.length > 0 && (
                <Button 
                  onClick={handleClearFilters} 
                  variant="outlined"
                  sx={{
                    borderColor: theme.palette.mode === 'dark' ? colors.blueAccent[400] : colors.blueAccent[600],
                    color: theme.palette.mode === 'dark' ? colors.blueAccent[400] : colors.blueAccent[600],
                    '&:hover': {
                      borderColor: theme.palette.mode === 'dark' ? colors.blueAccent[300] : colors.blueAccent[700],
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[300] : colors.blueAccent[50]
                    }
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </Box>
          ) : (
            <DataGrid
              rows={filteredMembers}
              columns={columns}
              getRowId={getRowId}
              disableRowSelectionOnClick
              disableColumnMenu={isMobile}
              density={isMobile ? 'compact' : 'standard'}
              pageSize={isMobile ? 5 : 10}
              rowsPerPageOptions={isMobile ? [5, 10] : [10, 25, 50]}
              pagination
              initialState={{
                sorting: {
                  sortModel: [{ field: 'id', sort: 'asc' }],
                },
              }}
              sx={{
                border: 'none',
                '& .MuiDataGrid-cell:focus': {
                  outline: 'none',
                },
                '& .MuiDataGrid-columnHeader:focus': {
                  outline: 'none',
                }
              }}
            />
          )}
        </Box>
      </Paper>

      {/* Add Member Dialog */}
      <Dialog 
        open={addDialogOpen} 
        onClose={() => setAddDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
        scroll="paper"
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 3,
            bgcolor: theme.palette.mode === 'dark' ? colors.primary[400] : '#ffffff',
            border: theme.palette.mode === 'light' ? `1px solid ${colors.grey[200]}` : 'none'
          }
        }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          borderBottom: `1px solid ${theme.palette.mode === 'dark' ? colors.primary[300] : colors.grey[200]}`,
          color: theme.palette.mode === 'dark' ? colors.grey[100] : colors.grey[900]
        }}>
          <PersonAdd />
          Add New Team Member
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="First Name" 
                fullWidth 
                value={newMember.first_name} 
                onChange={(e) => setNewMember({ ...newMember, first_name: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Last Name" 
                fullWidth 
                value={newMember.last_name} 
                onChange={(e) => setNewMember({ ...newMember, last_name: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Email" 
                type="email" 
                fullWidth 
                value={newMember.email} 
                onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Phone" 
                fullWidth 
                value={newMember.phone} 
                onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Badge Number" 
                fullWidth 
                value={newMember.badge_number} 
                onChange={(e) => setNewMember({ ...newMember, badge_number: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Position" 
                fullWidth 
                value={newMember.position} 
                onChange={(e) => setNewMember({ ...newMember, position: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Department" 
                fullWidth 
                value={newMember.department} 
                onChange={(e) => setNewMember({ ...newMember, department: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Shift Type" 
                select 
                fullWidth 
                value={newMember.shift_type} 
                onChange={(e) => setNewMember({ ...newMember, shift_type: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              >
                <MenuItem value="day">Day</MenuItem>
                <MenuItem value="night">Night</MenuItem>
                <MenuItem value="evening">Evening</MenuItem>
                <MenuItem value="rotating">Rotating</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Rank" 
                fullWidth 
                value={newMember.rank} 
                onChange={(e) => setNewMember({ ...newMember, rank: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Experience Years" 
                type="number" 
                fullWidth 
                value={newMember.experience_years} 
                onChange={(e) => setNewMember({ ...newMember, experience_years: parseInt(e.target.value || '0') })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Emergency Contact" 
                fullWidth 
                value={newMember.emergency_contact} 
                onChange={(e) => setNewMember({ ...newMember, emergency_contact: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                margin="dense" 
                label="Emergency Phone" 
                fullWidth 
                value={newMember.emergency_phone} 
                onChange={(e) => setNewMember({ ...newMember, emergency_phone: e.target.value })}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                margin="dense" 
                label="Hire Date" 
                type="date" 
                fullWidth 
                value={newMember.hire_date} 
                onChange={(e) => setNewMember({ ...newMember, hire_date: e.target.value })} 
                InputLabelProps={{ shrink: true }}
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                  } 
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ 
          p: 3, 
          borderTop: `1px solid ${theme.palette.mode === 'dark' ? colors.primary[300] : colors.grey[200]}`,
          gap: 1
        }}>
          <Button 
            onClick={() => setAddDialogOpen(false)}
            variant="outlined"
            fullWidth={isMobile}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleAddMember} 
            variant="contained"
            fullWidth={isMobile}
            sx={{ 
              bgcolor: colors.blueAccent[600],
              '&:hover': { bgcolor: colors.blueAccent[700] }
            }}
          >
            Add Member
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog 
        open={editDialogOpen} 
        onClose={() => setEditDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
        scroll="paper"
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 3,
            bgcolor: theme.palette.mode === 'dark' ? colors.primary[400] : '#ffffff',
            border: theme.palette.mode === 'light' ? `1px solid ${colors.grey[200]}` : 'none'
          }
        }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          borderBottom: `1px solid ${theme.palette.mode === 'dark' ? colors.primary[300] : colors.grey[200]}`,
          color: theme.palette.mode === 'dark' ? colors.grey[100] : colors.grey[900]
        }}>
          <Edit />
          Edit Team Member
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {selectedMember && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="First Name" 
                  fullWidth 
                  value={selectedMember.first_name || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, first_name: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Last Name" 
                  fullWidth 
                  value={selectedMember.last_name || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, last_name: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Email" 
                  type="email" 
                  fullWidth 
                  value={selectedMember.email || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, email: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Phone" 
                  fullWidth 
                  value={selectedMember.phone || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, phone: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Badge Number" 
                  fullWidth 
                  value={selectedMember.badge_number || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, badge_number: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Position" 
                  fullWidth 
                  value={selectedMember.position || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, position: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Department" 
                  fullWidth 
                  value={selectedMember.department || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, department: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Shift Type" 
                  select 
                  fullWidth 
                  value={selectedMember.shift_type || 'day'} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, shift_type: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                >
                  <MenuItem value="day">Day</MenuItem>
                  <MenuItem value="night">Night</MenuItem>
                  <MenuItem value="evening">Evening</MenuItem>
                  <MenuItem value="rotating">Rotating</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Rank" 
                  fullWidth 
                  value={selectedMember.rank || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, rank: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Experience Years" 
                  type="number" 
                  fullWidth 
                  value={selectedMember.experience_years || 0} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, experience_years: parseInt(e.target.value || '0') })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Emergency Contact" 
                  fullWidth 
                  value={selectedMember.emergency_contact || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, emergency_contact: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  margin="dense" 
                  label="Emergency Phone" 
                  fullWidth 
                  value={selectedMember.emergency_phone || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, emergency_phone: e.target.value })}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  margin="dense" 
                  label="Hire Date" 
                  type="date" 
                  fullWidth 
                  value={selectedMember.hire_date || ''} 
                  onChange={(e) => setSelectedMember({ ...selectedMember, hire_date: e.target.value })} 
                  InputLabelProps={{ shrink: true }}
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      bgcolor: theme.palette.mode === 'dark' ? colors.primary[600] : colors.grey[50] 
                    } 
                  }}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ 
          p: 3, 
          borderTop: `1px solid ${theme.palette.mode === 'dark' ? colors.primary[300] : colors.grey[200]}`,
          gap: 1
        }}>
          <Button 
            onClick={() => setEditDialogOpen(false)}
            variant="outlined"
            fullWidth={isMobile}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleEditMember} 
            variant="contained"
            fullWidth={isMobile}
            sx={{ 
              bgcolor: colors.blueAccent[600],
              '&:hover': { bgcolor: colors.blueAccent[700] }
            }}
          >
            Update Member
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SecurityTeam;
