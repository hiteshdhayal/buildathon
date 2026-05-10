import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Public pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import ProviderProfilePage from './pages/ProviderProfilePage';

// Customer pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerBookingsPage from './pages/customer/CustomerBookingsPage';
import BookingDetailPage from './pages/customer/BookingDetailPage';
import BookingFormPage from './pages/customer/BookingFormPage';

// Provider pages
import ProviderDashboard from './pages/provider/ProviderDashboard';
import ProviderBookingsPage from './pages/provider/ProviderBookingsPage';
import ProviderBookingDetail from './pages/provider/ProviderBookingDetail';
import ProviderServicesPage from './pages/provider/ProviderServicesPage';
import ProviderProfileEditPage from './pages/provider/ProviderProfileEditPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProvidersPage from './pages/admin/AdminProvidersPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-950">
          <Navbar />
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:id" element={<ServiceDetailPage />} />
            <Route path="/providers/:id" element={<ProviderProfilePage />} />

            {/* Customer routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute roles={['customer']}>
                <CustomerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/bookings" element={
              <ProtectedRoute roles={['customer']}>
                <CustomerBookingsPage />
              </ProtectedRoute>
            } />
            <Route path="/bookings/:id" element={
              <ProtectedRoute roles={['customer']}>
                <BookingDetailPage />
              </ProtectedRoute>
            } />
            <Route path="/book/:serviceId" element={
              <ProtectedRoute roles={['customer']}>
                <BookingFormPage />
              </ProtectedRoute>
            } />

            {/* Provider routes */}
            <Route path="/provider/dashboard" element={
              <ProtectedRoute roles={['provider']}>
                <ProviderDashboard />
              </ProtectedRoute>
            } />
            <Route path="/provider/bookings" element={
              <ProtectedRoute roles={['provider']}>
                <ProviderBookingsPage />
              </ProtectedRoute>
            } />
            <Route path="/provider/bookings/:id" element={
              <ProtectedRoute roles={['provider']}>
                <ProviderBookingDetail />
              </ProtectedRoute>
            } />
            <Route path="/provider/services" element={
              <ProtectedRoute roles={['provider']}>
                <ProviderServicesPage />
              </ProtectedRoute>
            } />
            <Route path="/provider/profile" element={
              <ProtectedRoute roles={['provider']}>
                <ProviderProfileEditPage />
              </ProtectedRoute>
            } />

            {/* Admin routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/providers" element={
              <ProtectedRoute roles={['admin']}>
                <AdminProvidersPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/categories" element={
              <ProtectedRoute roles={['admin']}>
                <AdminCategoriesPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/bookings" element={
              <ProtectedRoute roles={['admin']}>
                <AdminBookingsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/reviews" element={
              <ProtectedRoute roles={['admin']}>
                <AdminReviewsPage />
              </ProtectedRoute>
            } />

            {/* 404 */}
            <Route path="*" element={
              <div className="flex h-64 flex-col items-center justify-center gap-4">
                <div className="text-6xl">🔍</div>
                <h1 className="text-2xl font-bold text-white">404 - Page Not Found</h1>
                <a href="/" className="text-blue-400 hover:text-blue-300">Go Home</a>
              </div>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
