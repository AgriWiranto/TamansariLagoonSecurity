import { useState, useEffect } from "react";
import { ProSidebar, Menu, MenuItem } from "react-pro-sidebar";
import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { Link } from "react-router-dom";
import "react-pro-sidebar/dist/css/styles.css";
import { tokens } from "../../theme";
import { useAuth } from "../../context/AuthContext";

// Security Department Icons
import DashboardIcon from "@mui/icons-material/Dashboard";
import SecurityIcon from "@mui/icons-material/Security";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import LockIcon from "@mui/icons-material/Lock";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import DirectionsWalkIcon from "@mui/icons-material/DirectionsWalk";
import GroupIcon from "@mui/icons-material/Group";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import ShieldIcon from "@mui/icons-material/Shield";

const Item = ({ title, to, icon, selected, setSelected }) => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  return (
    <MenuItem
      active={selected === title}
      style={{
        color: colors.grey[100],
      }}
      onClick={() => setSelected(title)}
      icon={icon}
    >
      <Typography>{title}</Typography>
      <Link to={to} />
    </MenuItem>
  );
};

const Sidebar = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);
  const { username } = useAuth();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selected, setSelected] = useState("Security Dashboard");

  // Fungsi cek lebar layar dan atur isCollapsed
  const handleResize = () => {
    if (window.innerWidth <= 768) {
      setIsCollapsed(true); // kecil = collapsed
    } else {
      setIsCollapsed(false); // besar = buka sidebar
    }
  };

  // Pas pertama kali render & pas resize layar, panggil handleResize
  useEffect(() => {
    handleResize(); // cek saat mount
    window.addEventListener("resize", handleResize); // listen resize

    // cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <Box
      sx={{
        height: "100vh", // penuh tinggi viewport
        overflow: "hidden", // hilangkan scroll
        "& .pro-sidebar-inner": {
          background: `${colors.primary[400]} !important`,
          height: "100vh", // supaya penuh tinggi sidebar
          overflowY: "hidden !important", // hilangkan scroll vertikal
        },
        "& .pro-icon-wrapper": {
          backgroundColor: "transparent !important",
        },
        "& .pro-inner-item": {
          padding: "5px 35px 5px 20px !important",
        },
        "& .pro-inner-item:hover": {
          color: "#868dfb !important",
        },
        "& .pro-menu-item.active": {
          color: "#6870fa !important",
        },
      }}
    >
      <ProSidebar collapsed={isCollapsed}>
        <Menu iconShape="square">
          {/* LOGO AND MENU ICON */}
          <MenuItem
            onClick={() => setIsCollapsed(!isCollapsed)}
            icon={isCollapsed ? <MenuOutlinedIcon /> : undefined}
            style={{
              margin: "10px 0 20px 0",
              color: colors.grey[100],
            }}
          >
            {!isCollapsed && (
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                ml="15px"
              >
                <Box display="flex" alignItems="center" gap="10px">
                  <ShieldIcon sx={{ fontSize: "28px", color: colors.blueAccent[500] }} />
                  <Typography variant="h3" color={colors.grey[100]} fontWeight="bold">
                    SecureOPS
                  </Typography>
                </Box>
                <IconButton onClick={() => setIsCollapsed(!isCollapsed)}>
                  <MenuOutlinedIcon />
                </IconButton>
              </Box>
            )}
          </MenuItem>

          {!isCollapsed && (
            <Box mb="25px">
              <Box display="flex" justifyContent="center" alignItems="center">
                <Box
                  width="100px"
                  height="100px"
                  borderRadius="50%"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  sx={{
                    background: `linear-gradient(135deg, ${colors.blueAccent[600]} 0%, ${colors.blueAccent[800]} 100%)`,
                    border: `3px solid ${colors.blueAccent[500]}`
                  }}
                >
                  <SecurityIcon sx={{ fontSize: "50px", color: "white" }} />
                </Box>
              </Box>
              <Box textAlign="center">
                <Typography
                  variant="h2"
                  color={colors.grey[100]}
                  fontWeight="bold"
                  sx={{ m: "10px 0 0 0" }}
                >
                  {username || "Security User"}
                </Typography>
                <Typography variant="h5" color={colors.blueAccent[300]}>
                  Security Department
                </Typography>
              </Box>
            </Box>
          )}

          <Box paddingLeft={isCollapsed ? undefined : "10%"}>
            {/* Main Dashboard */}
            <Item
              title="Security Dashboard"
              to="/security-dashboard"
              icon={<DashboardIcon />}
              selected={selected}
              setSelected={setSelected}
            />

            <Typography
              variant="h6"
              color={colors.grey[300]}
              sx={{ m: "15px 0 5px 20px" }}
            >
              MONITORING
            </Typography>
            <Item
              title="CCTV System"
              to="/cctv"
              icon={<CameraAltIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Access Control"
              to="/access-control"
              icon={<LockIcon />}
              selected={selected}
              setSelected={setSelected}
            />

            <Typography
              variant="h6"
              color={colors.grey[300]}
              sx={{ m: "15px 0 5px 20px" }}
            >
              OPERATIONS
            </Typography>
            <Item
              title="Emergency System"
              to="/emergency-system"
              icon={<LocalHospitalIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Patrol Management"
              to="/patrol-management"
              icon={<DirectionsWalkIcon />}
              selected={selected}
              setSelected={setSelected}
            />

            <Typography
              variant="h6"
              color={colors.grey[300]}
              sx={{ m: "15px 0 5px 20px" }}
            >
              MANAGEMENT
            </Typography>
            <Item
              title="Security Team"
              to="/security-team"
              icon={<GroupIcon />}
              selected={selected}
              setSelected={setSelected}
            />

            <Typography
              variant="h6"
              color={colors.grey[300]}
              sx={{ m: "15px 0 5px 20px" }}
            >
              SYSTEM
            </Typography>
            <Item
              title="Settings"
              to="/settings"
              icon={<SettingsIcon />}
              selected={selected}
              setSelected={setSelected}
            />
            <Item
              title="Logout"
              to="/logout"
              icon={<LogoutIcon />}
              selected={selected}
              setSelected={setSelected}
            />
          </Box>
        </Menu>
      </ProSidebar>
    </Box>
  );
};

export default Sidebar;
