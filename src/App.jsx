import { Suspense, lazy, useEffect } from 'react';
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
import ToastContainer from './components/ToastContainer';
import HomePage from './pages/HomePage';

const AdminLayout = lazy(() => import('./components/AdminLayout'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const AdminOrdersPage = lazy(() => import('./pages/AdminOrdersPage'));
const AdminHistoryPage = lazy(() => import('./pages/AdminHistoryPage'));
const AdminCustomersPage = lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminPromoPage = lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({ default: m.AdminPromoPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/AdminSectionPages').then((m) => ({ default: m.AdminSettingsPage }))
);

function RouteFallback() {
  return (
    <div className="grid min-h-[40vh] place-items-center text-sm text-sreang-muted">
      Memuat halaman...
    </div>
  );
}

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
        <Suspense fallback={<RouteFallback />}>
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
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
