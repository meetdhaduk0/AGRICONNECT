import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import FarmerDashboard from './pages/FarmerDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import RetailerDashboard from './pages/RetailerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';
import AdminFarmers from './pages/AdminFarmers';
import Profile from './pages/Profile';
import MyProducts from './pages/MyProducts';
import ProductForm from './pages/ProductForm';
import Market from './pages/Market';

// /dashboard sends each user to the dashboard of their own role
function DashboardRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <p className="page-note">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/dashboard/${user.role}`} replace />;
}

export default function App() {
  const { pathname } = useLocation();
  // Login and register use their own full-screen layout, so no navbar there
  const hideNavbar = pathname === '/login' || pathname === '/register';

  return (
    <>
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="/dashboard/farmer" element={<ProtectedRoute roles={['farmer']}><FarmerDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/customer" element={<ProtectedRoute roles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/retailer" element={<ProtectedRoute roles={['retailer']}><RetailerDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/admin/farmers" element={<ProtectedRoute roles={['admin']}><AdminFarmers /></ProtectedRoute>} />
        <Route path="/farmer/products" element={<ProtectedRoute roles={['farmer']}><MyProducts /></ProtectedRoute>} />
        <Route path="/farmer/products/new" element={<ProtectedRoute roles={['farmer']}><ProductForm /></ProtectedRoute>} />
        <Route path="/farmer/products/:id/edit" element={<ProtectedRoute roles={['farmer']}><ProductForm /></ProtectedRoute>} />
        <Route path="/market" element={<ProtectedRoute roles={['customer', 'retailer']}><Market /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}