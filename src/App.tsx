import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { WebSocketProvider } from './contexts/WebSocketContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CallMonitor from './pages/CallMonitor';
import AgentLogs from './pages/AgentLogs';
import PromptEditor from './pages/PromptEditor';
import TwilioConfig from './pages/TwilioConfig';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import SingaporeFinance from './pages/SingaporeFinance';
import SmartAccounting from './pages/SmartAccounting';
import VoiceDashboard from './pages/VoiceDashboard';
import DepartmentMessaging from './pages/DepartmentMessaging';
import Login from './pages/Login';
import type { ReactNode } from 'react';
import './App.css';

// Redirects signed-out users to /login, remembering where they wanted to go.
function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <WebSocketProvider>
            <Router>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route
                  path="/*"
                  element={
                    <RequireAuth>
                      <Layout>
                        <Routes>
                          <Route path="/" element={<Dashboard />} />
                          <Route path="/calls" element={<CallMonitor />} />
                          <Route path="/logs" element={<AgentLogs />} />
                          <Route path="/prompts" element={<PromptEditor />} />
                          <Route path="/twilio" element={<TwilioConfig />} />
                          <Route path="/analytics" element={<Analytics />} />
                          <Route path="/settings" element={<Settings />} />
                          <Route path="/singapore-finance" element={<SingaporeFinance />} />
                          <Route path="/smart-accounting" element={<SmartAccounting />} />
                          <Route path="/voice" element={<VoiceDashboard />} />
                          <Route path="/departments" element={<DepartmentMessaging />} />
                          <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                      </Layout>
                    </RequireAuth>
                  }
                />
              </Routes>
            </Router>
          </WebSocketProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
