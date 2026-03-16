import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SoundProvider } from './context/SoundContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleRoute from './components/common/RoleRoute';
import AppLayout from './components/layout/AppLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import PrizeGamePage from './pages/PrizeGamePage';
import NotFound from './pages/NotFound';
import Loader from './components/common/Loader';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Landing />;
  return <Navigate to={user.role === 'teacher' ? '/teacher' : '/student'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SoundProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected teacher routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<RoleRoute role="teacher" />}>
                <Route element={<AppLayout />}>
                  <Route path="/teacher" element={<TeacherDashboard />} />
                </Route>
              </Route>
            </Route>

            {/* Protected student routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<RoleRoute role="student" />}>
                <Route element={<AppLayout />}>
                  <Route path="/student" element={<StudentDashboard />} />
                  <Route path="/student/games" element={<PrizeGamePage />} />
                </Route>
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </SoundProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
