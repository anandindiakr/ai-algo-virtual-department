import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { WebSocketProvider } from './contexts/WebSocketContext';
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
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <WebSocketProvider>
          <Router>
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
              </Routes>
            </Layout>
          </Router>
        </WebSocketProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
