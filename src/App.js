import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Topbar from "./scenes/global/Topbar";
import Sidebar from "./scenes/global/Sidebar";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { ColorModeContext, useMode } from "./theme";
import ModernLoginPage from './auth/ModernLoginPage';
import ModernLogoutPage from './auth/ModernLogoutPage';
import { AuthProvider, useAuth } from './context/AuthContext';

// Security Department Components Only
import SecurityDashboard from "./scenes/security-dashboard";
import SecurityDashboardSimple from "./scenes/security-dashboard/test";
import CCTV from "./scenes/cctv";
import AccessControl from "./scenes/access-control";
import EmergencySystem from "./scenes/emergency-system";
import PatrolManagement from "./scenes/patrol-management";
import SecurityTeam from "./scenes/security-team";
import SecurityTeamSimple from "./scenes/security-team/simple";
import SecurityTeamTestMinimal from "./scenes/security-team/test-minimal";
import SecurityTeamDebugAPI from "./scenes/security-team/debug-api";
import Settings from "./scenes/settings";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  return children;
};

function AppContent() {
  const [theme, colorMode] = useMode();
  const [isSidebar, setIsSidebar] = useState(true);
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        color: 'white',
        fontSize: '18px'
      }}>
        <div>Loading Security System...</div>
      </div>
    );
  }

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div className="app">
          {/* Render Sidebar and Topbar only if authenticated */}
          {isAuthenticated && <Sidebar isSidebar={isSidebar} />}
          <main className="content">
            {isAuthenticated && <Topbar setIsSidebar={setIsSidebar} />}
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={
                isAuthenticated ? <Navigate to="/security-dashboard" /> : <ModernLoginPage />
              } />
              
              {/* Protected Security Routes Only */}
              <Route path="/" element={
                <ProtectedRoute>
                  <SecurityDashboard />
                </ProtectedRoute>
              } />
              <Route path="/security-dashboard" element={
                <ProtectedRoute>
                  <SecurityDashboard />
                </ProtectedRoute>
              } />
              <Route path="/security-dashboard-test" element={
                <ProtectedRoute>
                  <SecurityDashboardSimple />
                </ProtectedRoute>
              } />
              <Route path="/cctv" element={
                <ProtectedRoute>
                  <CCTV />
                </ProtectedRoute>
              } />
              <Route path="/access-control" element={
                <ProtectedRoute>
                  <AccessControl />
                </ProtectedRoute>
              } />
              <Route path="/emergency-system" element={
                <ProtectedRoute>
                  <EmergencySystem />
                </ProtectedRoute>
              } />
              <Route path="/patrol-management" element={
                <ProtectedRoute>
                  <PatrolManagement />
                </ProtectedRoute>
              } />
              <Route path="/security-team" element={
                <ProtectedRoute>
                  <SecurityTeam />
                </ProtectedRoute>
              } />
              <Route path="/security-team-simple" element={
                <ProtectedRoute>
                  <SecurityTeamSimple />
                </ProtectedRoute>
              } />
              <Route path="/security-team-test" element={
                <ProtectedRoute>
                  <SecurityTeamTestMinimal />
                </ProtectedRoute>
              } />
              <Route path="/security-team-debug" element={
                <ProtectedRoute>
                  <SecurityTeamDebugAPI />
                </ProtectedRoute>
              } />
              <Route path="/logout" element={
                <ProtectedRoute>
                  <ModernLogoutPage />
                </ProtectedRoute>
              } />
              <Route path="/settings" element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              } />
              
              {/* Redirect any other route to security dashboard */}
              <Route path="*" element={
                <ProtectedRoute>
                  <Navigate to="/security-dashboard" />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
        </div>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
