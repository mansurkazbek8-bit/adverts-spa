import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdvertDetailPage from './pages/AdvertDetailPage';
import MyAdvertsPage from './pages/MyAdvertsPage';
import CreateAdvertPage from './pages/CreateAdvertPage';
import EditAdvertPage from './pages/EditAdvertPage';
import ProfilePage from './pages/ProfilePage';
import PaidServicesPage from './pages/PaidServicesPage';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/adverts/:id" element={<AdvertDetailPage />} />
        <Route path="/my-adverts" element={<PrivateRoute><MyAdvertsPage /></PrivateRoute>} />
        <Route path="/create" element={<PrivateRoute><CreateAdvertPage /></PrivateRoute>} />
        <Route path="/adverts/:id/edit" element={<PrivateRoute><EditAdvertPage /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/adverts/:id/services" element={<PrivateRoute><PaidServicesPage /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
