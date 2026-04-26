import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import OnboardingQuestionnaire from './pages/onboarding/Questionnaire';
import OnboardingVoice from './pages/onboarding/VoiceRecording';
import OnboardingVerify from './pages/onboarding/VoiceVerification';
import OnboardingComplete from './pages/onboarding/Complete';
import Dashboard from './pages/Dashboard';
import ChatSession from './pages/ChatSession';
import ConversationHistory from './pages/ConversationHistory';
import Insights from './pages/Insights';
import Settings from './pages/Settings';
import Pricing from './pages/Pricing';
import AdminPanel from './pages/AdminPanel';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user?.is_admin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Onboarding */}
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingQuestionnaire /></ProtectedRoute>} />
      <Route path="/onboarding/voice" element={<ProtectedRoute><OnboardingVoice /></ProtectedRoute>} />
      <Route path="/onboarding/verify" element={<ProtectedRoute><OnboardingVerify /></ProtectedRoute>} />
      <Route path="/onboarding/complete" element={<ProtectedRoute><OnboardingComplete /></ProtectedRoute>} />

      {/* App */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/session" element={<ProtectedRoute><ChatSession /></ProtectedRoute>} />
      <Route path="/session/:id" element={<ProtectedRoute><ChatSession /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><ConversationHistory /></ProtectedRoute>} />
      <Route path="/insights" element={<ProtectedRoute><Insights /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
