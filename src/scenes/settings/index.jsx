import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Avatar,
  Alert as MuiAlert,
  Tabs,
  Tab,
  Paper,
  CircularProgress,
  Snackbar,
  IconButton,
  InputAdornment,
  Divider,
  Tooltip,
  Chip,
} from "@mui/material";
import { useTheme, alpha } from "@mui/material/styles";
import {
  Person,
  Security,
  PhotoCamera,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Work as WorkIcon,
  Apartment as ApartmentIcon,
  Badge as BadgeIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
  Logout as LogoutIcon,
} from "@mui/icons-material";
import { Formik } from "formik";
import * as yup from "yup";
import Header from "../../components/Header";
import { useAuth } from "../../context/AuthContext";

// Use CRA env var if set, otherwise fall back to local API
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const Settings = () => {
  const { username, updateUsername } = useAuth();
  const theme = useTheme();

  // UI state
  const [tabValue, setTabValue] = useState(0);
  const [profileImage, setProfileImage] = useState("/assets/user.png");
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });

  // Fetch user profile
  const fetchUserProfile = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
        if (data.profile_image) setProfileImage(data.profile_image);
      } else {
        // Fallback demo
        setUserProfile({
          id: 1,
          firstName: username?.split(" ")[0] || "Admin",
          lastName: username?.split(" ")[1] || "User",
          email: "admin@securitylagoon.com",
          phone: "+62 812-3456-7890",
          department: "Security Management",
          position: "System Administrator",
          address: "Jakarta, Indonesia",
          bio: "Security system administrator with 5+ years experience",
          profile_image: "/assets/user.png",
          last_login: new Date().toISOString(),
          two_factor_enabled: true,
          active_sessions: 2,
        });
      }
    } catch (err) {
      console.error("Fetch profile error:", err);
      // Fallback demo
      setUserProfile({
        id: 1,
        firstName: username?.split(" ")[0] || "Admin",
        lastName: username?.split(" ")[1] || "User",
        email: "admin@securitylagoon.com",
        phone: "+62 812-3456-7890",
        department: "Security Management",
        position: "System Administrator",
        address: "Jakarta, Indonesia",
        bio: "Security system administrator with 5+ years experience",
        profile_image: "/assets/user.png",
        last_login: new Date().toISOString(),
        two_factor_enabled: true,
        active_sessions: 2,
      });
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => { fetchUserProfile(); }, [fetchUserProfile]);

  const handleTabChange = (_e, v) => setTabValue(v);

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("profileImage", file);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/users/upload-avatar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setProfileImage(data.imageUrl);
        setUserProfile((p) => ({ ...p, profile_image: data.imageUrl }));
        setSnackbar({ open: true, message: "Profile image updated", severity: "success" });
      } else {
        // Local preview fallback
        const reader = new FileReader();
        reader.onload = (e) => {
          setProfileImage(String(e.target?.result));
          setSnackbar({ open: true, message: "Profile image updated locally (demo)", severity: "info" });
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      console.error("Upload avatar error:", err);
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileImage(String(e.target?.result));
        setSnackbar({ open: true, message: "Profile image updated locally (demo)", severity: "info" });
      };
      reader.readAsDataURL(file);
    } finally {
      setSaving(false);
    }
  };

  const handleFormSubmit = async (values) => {
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(values),
        credentials: "include",
      });

      if (response.ok) {
        const updated = await response.json();
        setUserProfile(updated);
        const newName = `${values.firstName} ${values.lastName}`.trim();
        if (newName) updateUsername(newName);
        setSnackbar({ open: true, message: "Profile updated", severity: "success" });
      } else {
        // demo fallback
        setUserProfile((p) => ({ ...p, ...values }));
        const newName = `${values.firstName} ${values.lastName}`.trim();
        if (newName) updateUsername(newName);
        setSnackbar({ open: true, message: "Profile updated locally (demo)", severity: "info" });
      }
    } catch (err) {
      console.error("Update profile error:", err);
      setUserProfile((p) => ({ ...p, ...values }));
      const newName = `${values.firstName} ${values.lastName}`.trim();
      if (newName) updateUsername(newName);
      setSnackbar({ open: true, message: "Profile updated locally (demo)", severity: "info" });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (values, { resetForm }) => {
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/users/change-password`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
        credentials: "include",
      });

      if (response.ok) {
        setSnackbar({ open: true, message: "Password changed", severity: "success" });
        resetForm();
      } else {
        const err = await response.json().catch(() => ({}));
        setSnackbar({ open: true, message: err.message || "Failed to change password", severity: "error" });
      }
    } catch (err) {
      console.error("Change password error:", err);
      setSnackbar({ open: true, message: "Password change simulated (demo)", severity: "info" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/users/logout-all`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        credentials: "include",
      });
      if (response.ok) {
        setSnackbar({ open: true, message: "Logged out from all devices", severity: "success" });
        setUserProfile((p) => ({ ...p, active_sessions: 1 }));
      } else {
        setSnackbar({ open: true, message: "Logout all simulated (demo)", severity: "info" });
      }
    } catch (err) {
      console.error("Logout all error:", err);
      setSnackbar({ open: true, message: "Logout all simulated (demo)", severity: "info" });
    } finally {
      setSaving(false);
    }
  };

  const handleCloseSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));

  // Schemas
  const userSchema = yup.object().shape({
    firstName: yup.string().required("First name is required"),
    lastName: yup.string().required("Last name is required"),
    email: yup.string().email("Invalid email format").required("Email is required"),
    phone: yup.string().required("Phone number is required"),
    department: yup.string(),
    position: yup.string(),
    address: yup.string(),
    bio: yup.string(),
  });

  const passwordSchema = yup.object().shape({
    currentPassword: yup.string().required("Current password is required"),
    newPassword: yup
      .string()
      .min(8, "Password must be at least 8 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/, "Must include uppercase, lowercase, number, and special character")
      .required("New password is required"),
    confirmPassword: yup.string().oneOf([yup.ref("newPassword"), null], "Passwords must match").required("Please confirm your password"),
  });

  // Derived values
  const initialValues = useMemo(() => ({
    firstName: userProfile?.firstName || "",
    lastName: userProfile?.lastName || "",
    email: userProfile?.email || "",
    phone: userProfile?.phone || "",
    department: userProfile?.department || "",
    position: userProfile?.position || "",
    address: userProfile?.address || "",
    bio: userProfile?.bio || "",
  }), [userProfile]);

  const passwordInitialValues = { currentPassword: "", newPassword: "", confirmPassword: "" };

  // Styled helpers
  const cardSx = {
    borderRadius: 3,
    background: `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.92)} 0%, ${alpha(theme.palette.background.paper, 0.86)} 100%)`,
    border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
    boxShadow: `0 10px 30px ${alpha(theme.palette.common.black, 0.15)}`,
  };

  return (
    <Box m="20px">
      <Header title="SETTINGS" subtitle="Manage Your Profile & Security Settings" />

      {loading ? (
        <Box display="flex" alignItems="center" justifyContent="center" minHeight={420}>
          <CircularProgress size={48} />
          <Typography variant="h6" ml={2}>Loading profile…</Typography>
        </Box>
      ) : (
        <Paper elevation={0} sx={{ mt: 3, borderRadius: 4, overflow: "hidden", border: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              px: 1,
              background: `linear-gradient(180deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.75)} 100%)`,
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              '& .MuiTab-root': { minWidth: 120, fontWeight: 800 },
            }}
          >
            <Tab icon={<Person />} iconPosition="start" label="Profile" />
            <Tab icon={<Security />} iconPosition="start" label="Security" />
          </Tabs>

          {/* Profile Tab */}
          {tabValue === 0 && (
            <Box p={{ xs: 2, md: 3 }}>
              <Grid container spacing={3}>
                {/* Avatar & meta */}
                <Grid item xs={12} md={4}>
                  <Card elevation={0} sx={cardSx}>
                    <CardContent sx={{ textAlign: "center", py: 4 }}>
                      <Box position="relative" display="inline-block">
                        <Avatar src={profileImage} sx={{ width: 132, height: 132, mx: "auto", mb: 2, border: `4px solid ${alpha(theme.palette.primary.main, 0.3)}` }} />
                        <Tooltip title="Change photo">
                          <IconButton component="label" size="large" sx={{ position: "absolute", bottom: 10, right: -6, bgcolor: theme.palette.primary.main, color: theme.palette.getContrastText(theme.palette.primary.main), boxShadow: 2, '&:hover': { bgcolor: theme.palette.primary.dark } }}>
                            <PhotoCamera />
                            <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
                          </IconButton>
                        </Tooltip>
                      </Box>

                      <Typography variant="h6" fontWeight={800} gutterBottom>{username}</Typography>
                      <Chip size="small" icon={<BadgeIcon />} label={userProfile?.position || "System Administrator"} sx={{ fontWeight: 700 }} />
                      <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>{userProfile?.department}</Typography>
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="caption" color="text.secondary">Last login</Typography>
                      <Typography variant="body2" fontWeight={700}>{userProfile?.last_login ? new Date(userProfile.last_login).toLocaleString() : "—"}</Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Profile form */}
                <Grid item xs={12} md={8}>
                  <Card elevation={0} sx={cardSx}>
                    <CardContent>
                      <Typography variant="subtitle1" color="primary" fontWeight={800} gutterBottom>Personal Information</Typography>
                      <Formik enableReinitialize onSubmit={handleFormSubmit} initialValues={initialValues} validationSchema={userSchema}>
                        {({ values, errors, touched, handleBlur, handleChange, handleSubmit }) => (
                          <form onSubmit={handleSubmit} noValidate>
                            <Grid container spacing={2}>
                              <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="First Name" name="firstName" value={values.firstName} onChange={handleChange} onBlur={handleBlur} error={!!touched.firstName && !!errors.firstName} helperText={touched.firstName && errors.firstName} InputProps={{ startAdornment: <InputAdornment position="start"><Person /></InputAdornment> }} />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Last Name" name="lastName" value={values.lastName} onChange={handleChange} onBlur={handleBlur} error={!!touched.lastName && !!errors.lastName} helperText={touched.lastName && errors.lastName} InputProps={{ startAdornment: <InputAdornment position="start"><Person /></InputAdornment> }} />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Email Address" name="email" value={values.email} onChange={handleChange} onBlur={handleBlur} error={!!touched.email && !!errors.email} helperText={touched.email && errors.email} InputProps={{ startAdornment: <InputAdornment position="start"><EmailIcon /></InputAdornment> }} />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Phone Number" name="phone" value={values.phone} onChange={handleChange} onBlur={handleBlur} error={!!touched.phone && !!errors.phone} helperText={touched.phone && errors.phone} InputProps={{ startAdornment: <InputAdornment position="start"><PhoneIcon /></InputAdornment> }} />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Department" name="department" value={values.department} onChange={handleChange} onBlur={handleBlur} InputProps={{ startAdornment: <InputAdornment position="start"><ApartmentIcon /></InputAdornment> }} />
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="Position" name="position" value={values.position} onChange={handleChange} onBlur={handleBlur} InputProps={{ startAdornment: <InputAdornment position="start"><WorkIcon /></InputAdornment> }} />
                              </Grid>
                              <Grid item xs={12}>
                                <TextField fullWidth label="Address" name="address" value={values.address} onChange={handleChange} onBlur={handleBlur} />
                              </Grid>
                              <Grid item xs={12}>
                                <TextField fullWidth label="Bio" name="bio" value={values.bio} onChange={handleChange} onBlur={handleBlur} multiline rows={3} placeholder="Tell us about yourself…" />
                              </Grid>
                            </Grid>
                            <Box display="flex" justifyContent="flex-end" mt={3}>
                              <Button type="submit" variant="contained" size="large" disabled={saving}>
                                {saving ? <CircularProgress size={22} /> : "Update Profile"}
                              </Button>
                            </Box>
                          </form>
                        )}
                      </Formik>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Security Tab */}
          {tabValue === 1 && (
            <Box p={{ xs: 2, md: 3 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card elevation={0} sx={cardSx}>
                    <CardContent>
                      <Typography variant="subtitle1" color="primary" fontWeight={800} gutterBottom>Change Password</Typography>
                      <Formik onSubmit={handlePasswordChange} initialValues={passwordInitialValues} validationSchema={passwordSchema}>
                        {({ values, errors, touched, handleBlur, handleChange, handleSubmit }) => (
                          <form onSubmit={handleSubmit} noValidate>
                            <Grid container spacing={2}>
                              <Grid item xs={12}>
                                <TextField fullWidth label="Current Password" name="currentPassword" type={showPw.current ? "text" : "password"} value={values.currentPassword} onChange={handleChange} onBlur={handleBlur} error={!!touched.currentPassword && !!errors.currentPassword} helperText={touched.currentPassword && errors.currentPassword} InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>, endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton onClick={() => setShowPw((p) => ({ ...p, current: !p.current }))} edge="end" aria-label="toggle password visibility">
                                      {showPw.current ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                  </InputAdornment>
                                ) }} />
                              </Grid>
                              <Grid item xs={12}>
                                <TextField fullWidth label="New Password" name="newPassword" type={showPw.next ? "text" : "password"} value={values.newPassword} onChange={handleChange} onBlur={handleBlur} error={!!touched.newPassword && !!errors.newPassword} helperText={touched.newPassword && errors.newPassword} InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>, endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton onClick={() => setShowPw((p) => ({ ...p, next: !p.next }))} edge="end" aria-label="toggle password visibility">
                                      {showPw.next ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                  </InputAdornment>
                                ) }} />
                              </Grid>
                              <Grid item xs={12}>
                                <TextField fullWidth label="Confirm New Password" name="confirmPassword" type={showPw.confirm ? "text" : "password"} value={values.confirmPassword} onChange={handleChange} onBlur={handleBlur} error={!!touched.confirmPassword && !!errors.confirmPassword} helperText={touched.confirmPassword && errors.confirmPassword} InputProps={{ startAdornment: <InputAdornment position="start"><LockIcon /></InputAdornment>, endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton onClick={() => setShowPw((p) => ({ ...p, confirm: !p.confirm }))} edge="end" aria-label="toggle password visibility">
                                      {showPw.confirm ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                  </InputAdornment>
                                ) }} />
                              </Grid>
                            </Grid>
                            <Box display="flex" justifyContent="flex-end" mt={3}>
                              <Button type="submit" variant="contained" color="secondary" size="large" disabled={saving}>
                                {saving ? <CircularProgress size={22} /> : "Change Password"}
                              </Button>
                            </Box>
                          </form>
                        )}
                      </Formik>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card elevation={0} sx={cardSx}>
                    <CardContent>
                      <Typography variant="subtitle1" color="primary" fontWeight={800} gutterBottom>Security Information</Typography>
                      <MuiAlert severity="info" sx={{ mb: 2 }}>
                        <Typography variant="body2"><strong>Last Login:</strong> {userProfile?.last_login ? new Date(userProfile.last_login).toLocaleString() : "—"}</Typography>
                      </MuiAlert>
                      <MuiAlert severity="success" sx={{ mb: 2 }}>
                        <Typography variant="body2"><strong>Two-Factor Authentication:</strong> {userProfile?.two_factor_enabled ? "Enabled" : "Disabled"}</Typography>
                      </MuiAlert>
                      <MuiAlert severity="warning"><Typography variant="body2"><strong>Active Sessions:</strong> {userProfile?.active_sessions ?? 0} devices</Typography></MuiAlert>
                      <Box mt={2}>
                        <Button variant="outlined" color="error" fullWidth startIcon={<LogoutIcon />} disabled={saving} onClick={handleLogoutAllDevices}>
                          {saving ? <CircularProgress size={22} /> : "Log Out All Devices"}
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}
        </Paper>
      )}

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <MuiAlert onClose={handleCloseSnackbar} severity={snackbar.severity} elevation={6} variant="filled" sx={{ borderRadius: 2 }}>
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default Settings;