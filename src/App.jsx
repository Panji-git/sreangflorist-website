import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/useApp';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminLayout from './components/AdminLayout';
import ToastContainer from './components/ToastContainer';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminHistoryPage from './pages/AdminHistoryPage';
import {
  AdminCustomersPage,
  AdminDashboardPage,
  AdminProductsPage,
  AdminPromoPage,
  AdminSettingsPage,
} from './pages/AdminSectionPages';

function PublicLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div key={location.pathname} className="page-transition">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);

  return null;
}

function RequireRole({ allowedRoles, fallback = '/admin/orders', children }) {
  const { user } = useApp();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={fallback} replace />;
  }
  return children || <Outlet />;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <ToastContainer />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/katalog" element={<CatalogPage />} />
            <Route
              path="/keranjang"
              element={
                <RequireRole allowedRoles={['customer']} fallback="/login">
                  <CartPage />
                </RequireRole>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route
            element={
              <RequireRole allowedRoles={['admin', 'super_admin']} fallback="/">
                <AdminLayout />
              </RequireRole>
            }
          >
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/produk" element={<Navigate to="/admin/produk/paket" replace />} />
            <Route path="/admin/produk/:section" element={<AdminProductsPage />} />
            <Route
              path="/admin/pelanggan"
              element={
                <RequireRole allowedRoles={['super_admin']} fallback="/admin/orders">
                  <AdminCustomersPage />
                </RequireRole>
              }
            />
            <Route path="/admin/promo" element={<AdminPromoPage />} />
            <Route
              path="/admin/history"
              element={
                <RequireRole allowedRoles={['super_admin']} fallback="/admin/orders">
                  <AdminHistoryPage />
                </RequireRole>
              }
            />
            <Route path="/admin/pengaturan" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
