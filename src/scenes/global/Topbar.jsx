import React, { useContext, useMemo, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  IconButton,
  useTheme,
  Menu,
  MenuItem,
  Typography,
  Badge,
  Chip,
  Divider,
  ListItemIcon,
  ListItemText,
  Tooltip,
  InputAdornment,
  OutlinedInput,
  Avatar,
  Stack
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SecurityIcon from '@mui/icons-material/Security';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LogoutIcon from '@mui/icons-material/Logout';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import { useNavigate } from 'react-router-dom';
import { ColorModeContext } from '../../theme';
import { useAuth } from '../../context/AuthContext';

/**
 * Topbar – modern, elegant, and responsive
 * - Uses AppBar with subtle translucency & blur
 * - Pill search with adornments & clear affordance
 * - Better spacing, accessibility labels, and tooltips
 * - Notification menu with header, Mark all read, and scroll area
 * - Consistent theming via MUI palette/tokens
 */

const Topbar = () => {
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);
  const navigate = useNavigate();
  const { logout, notifications, clearNotification, username } = useAuth();

  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationEl, setNotificationEl] = useState(null);

  const openProfile = Boolean(anchorEl);
  const openNotif = Boolean(notificationEl);

  const initials = useMemo(() => {
    const name = username || 'Security User';
    const parts = name.split(' ').filter(Boolean);
    return (parts[0]?.[0] || 'S') + (parts[1]?.[0] || 'U');
  }, [username]);

  const handleProfileClick = (event) => setAnchorEl(event.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);

  const handleNotificationClick = (event) => setNotificationEl(event.currentTarget);
  const handleNotificationClose = () => setNotificationEl(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
    handleProfileClose();
  };

  const handleSettings = () => {
    navigate('/settings');
    handleProfileClose();
  };

  const handleMarkAll = () => {
    notifications.forEach(n => clearNotification(n.id));
  };

  // Styles
  const barBg = alpha(theme.palette.background.paper, 0.7);
  const borderCol = alpha(theme.palette.divider, 0.6);

  return (
    <AppBar
      elevation={0}
      color="transparent"
      position="sticky"
      sx={{
        backdropFilter: 'saturate(180%) blur(10px)',
        background: `linear-gradient(180deg, ${barBg} 0%, ${alpha(barBg, 0.85)} 100%)`,
        borderBottom: `1px solid ${borderCol}`,
      }}
    >
      <Toolbar sx={{ minHeight: 72, px: { xs: 2, sm: 3 } }}>
        {/* LEFT – Search + Status chips */}
        <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
          {/* Search */}
          <OutlinedInput
          placeholder="Search security data…"
          size="small"
          fullWidth
          startAdornment={<InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>}
          sx={{
            maxWidth: 420,
            borderRadius: 999,
            bgcolor: theme.palette.mode === 'dark' 
              ? alpha(theme.palette.common.white, 0.15) 
              : alpha(theme.palette.grey[100], 0.9),
            '& .MuiOutlinedInput-notchedOutline': { borderColor: alpha(theme.palette.divider, 0.5) },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: alpha(theme.palette.text.primary, 0.2) },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.primary.main },
          }}
          inputProps={{ 'aria-label': 'Search security data' }}
        />

          {/* Status chips (hide on xs to save space) */}
          <Stack direction="row" spacing={1} alignItems="center" display={{ xs: 'none', md: 'flex' }}>
            <Chip
              icon={<SecurityIcon />}
              label="All Systems Active"
              size="small"
              sx={{
                bgcolor: alpha(theme.palette.success.main, 0.18),
                color: theme.palette.success.main,
                fontWeight: 700,
              }}
            />
            <Chip
              icon={<LocalHospitalIcon />}
              label="No Alerts"
              size="small"
              sx={{
                bgcolor: alpha(theme.palette.info.main, 0.18),
                color: theme.palette.info.main,
                fontWeight: 700,
              }}
            />
          </Stack>
        </Stack>

        {/* RIGHT – User controls */}
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ ml: 2 }}>
          {/* Welcome text (sm+) */}
          <Box textAlign="right" mr={1.5} display={{ xs: 'none', sm: 'block' }}>
            <Typography variant="caption" color="text.secondary">Welcome back,</Typography>
            <Typography variant="body2" fontWeight={800} sx={{ color: theme.palette.primary.main }}>
              {username || 'Security User'}
            </Typography>
          </Box>

          {/* Theme toggle */}
          <Tooltip title="Toggle theme">
            <IconButton onClick={colorMode.toggleColorMode} aria-label="Toggle theme" size="medium">
              {theme.palette.mode === 'dark' ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
            </IconButton>
          </Tooltip>

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton onClick={handleNotificationClick} aria-label="Open notifications" size="medium">
              <Badge badgeContent={notifications.length} color="error">
                <NotificationsOutlinedIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* Settings */}
          <Tooltip title="Settings">
            <IconButton onClick={handleSettings} aria-label="Open settings" size="medium">
              <SettingsOutlinedIcon />
            </IconButton>
          </Tooltip>

          {/* Profile menu (avatar with initials) */}
          <Tooltip title="Account">
            <IconButton onClick={handleProfileClick} aria-controls={openProfile ? 'profile-menu' : undefined} aria-haspopup="true" aria-expanded={openProfile ? 'true' : undefined} size="medium">
              <Avatar sx={{ width: 32, height: 32, bgcolor: alpha(theme.palette.primary.main, 0.2), color: theme.palette.primary.main, fontSize: 14, fontWeight: 800 }}>
                {initials}
              </Avatar>
            </IconButton>
          </Tooltip>

          {/* Notifications menu */}
          <Menu
            id="notification-menu"
            anchorEl={notificationEl}
            open={openNotif}
            onClose={handleNotificationClose}
            PaperProps={{
              sx: {
                width: 340,
                maxWidth: '90vw',
                maxHeight: 420,
                overflowY: 'auto',
                borderRadius: 2,
                border: `1px solid ${borderCol}`,
                boxShadow: `0 10px 30px ${alpha(theme.palette.common.black, 0.2)}`,
                p: 0.5,
              },
            }}
          >
            <Box px={1} py={1} display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" fontWeight={800}>Notifications</Typography>
              {notifications.length > 0 && (
                <Chip
                  size="small"
                  variant="outlined"
                  onClick={handleMarkAll}
                  icon={<MarkEmailReadIcon sx={{ fontSize: 16 }} />}
                  label="Mark all read"
                />
              )}
            </Box>
            <Divider />

            {notifications.length === 0 ? (
              <MenuItem disabled>
                <ListItemText primary={<Typography color="text.secondary">No new security alerts</Typography>} />
              </MenuItem>
            ) : (
              notifications.map((note) => (
                <MenuItem key={note.id} onClick={() => clearNotification(note.id)} sx={{ alignItems: 'flex-start', py: 1 }}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Badge variant="dot" color="error">
                      <NotificationsOutlinedIcon fontSize="small" />
                    </Badge>
                  </ListItemIcon>
                  <ListItemText
                    primary={<Typography variant="body2" fontWeight={600}>{note.message}</Typography>}
                    secondary={<Typography variant="caption" color="text.secondary">{note.timestamp}</Typography>}
                  />
                </MenuItem>
              ))
            )}
          </Menu>

          {/* Profile menu */}
          <Menu
            id="profile-menu"
            anchorEl={anchorEl}
            open={openProfile}
            onClose={handleProfileClose}
            PaperProps={{
              sx: {
                borderRadius: 2,
                border: `1px solid ${borderCol}`,
                boxShadow: `0 10px 30px ${alpha(theme.palette.common.black, 0.2)}`,
                minWidth: 200,
              },
            }}
          >
            <MenuItem onClick={handleSettings}>
              <ListItemIcon><SettingsOutlinedIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary="Settings" />
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary="Logout" />
            </MenuItem>
          </Menu>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
