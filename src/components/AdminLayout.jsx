import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ChevronDown,
  Globe,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Package,
  PanelLeft,
  ShoppingBag,
  SlidersHorizontal,
  Sun,
  Tag,
  Users,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import './AdminLayout.css';

function loadCollapsed() {
  try {
    return localStorage.getItem('sb-collapsed') === '1';
  } catch {
    return false;
  }
}

export default function AdminLayout() {
  const { user, activeAdminCount, logout, theme, toggleTheme } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(loadCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isProductsRoute = location.pathname.startsWith('/admin/produk');
  const [productsMenuOpen, setProductsMenuOpen] = useState(isProductsRoute);

  const PRODUCT_SUBMENUS = [
    { to: '/admin/produk/katalog', label: 'Kategori Katalog' },
    { to: '/admin/produk/paket', label: 'Paket Jadi' },
    { to: '/admin/produk/model', label: 'Model Buket' },
    { to: '/admin/produk/wrap', label: 'Jenis Wrap' },
    { to: '/admin/produk/bunga', label: 'Jenis Bunga' },
    { to: '/admin/produk/ukuran', label: 'Ukuran Buket' },
  ];

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sb-collapsed', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      setMobileOpen(false);
      navigate('/');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isSuperAdmin = user?.role === 'super_admin';
  const shellClass = [
    'admin-shell',
    collapsed ? 'is-collapsed' : '',
    mobileOpen ? 'is-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const linkClass = ({ isActive }) => `sb-link ${isActive ? 'active' : ''}`;

  return (
    <div className={shellClass} data-theme={theme}>
      <aside className="admin-sidebar" aria-label="Menu admin">
        {/* 1. Brand */}
        <div className="sb-brand">
          <span className="sb-logo" aria-hidden="true">
            S
          </span>
          <span className="sb-name">
            <strong>Sreang</strong>
            <em>Florist admin</em>
          </span>
          <button
            type="button"
            className="sb-toggle"
            onClick={toggleCollapse}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ringkas sidebar'}
            title={collapsed ? 'Perluas sidebar' : 'Ringkas sidebar'}
          >
            <PanelLeft size={20} className="sb-icon" />
          </button>
        </div>

        {/* 2. Navigasi (dikelompokkan) */}
        <nav className="sb-nav">
          <div className="sb-group">
            <h2>Utama</h2>
            <ul>
              <li>
                <NavLink
                  to="/admin/dashboard"
                  onClick={() => setMobileOpen(false)}
                  title="Dashboard"
                  className={linkClass}
                >
                  <LayoutDashboard size={20} className="sb-icon" />
                  <span className="sb-label">Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/orders"
                  onClick={() => setMobileOpen(false)}
                  title="Pesanan"
                  className={linkClass}
                >
                  <ShoppingBag size={20} className="sb-icon" />
                  <span className="sb-label">Pesanan</span>
                  {activeAdminCount > 0 && (
                    <span className="sb-badge">{activeAdminCount}</span>
                  )}
                </NavLink>
              </li>
            </ul>
          </div>

          <div className="sb-group">
            <h2>Toko</h2>
            <ul>
              <li>
                <button
                  type="button"
                  onClick={() => setProductsMenuOpen((prev) => !prev)}
                  title="Produk"
                  className={`sb-link ${isProductsRoute ? 'active' : ''}`}
                  aria-expanded={productsMenuOpen}
                >
                  <Package size={20} className="sb-icon" />
                  <span className="sb-label">Produk</span>
                  <ChevronDown
                    size={16}
                    className={`sb-chevron ${productsMenuOpen ? 'is-open' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {productsMenuOpen && !collapsed && (
                  <ul className="sb-sub">
                    {PRODUCT_SUBMENUS.map((sub) => (
                      <li key={sub.to}>
                        <NavLink
                          to={sub.to}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            `sb-sublink ${isActive ? 'active' : ''}`
                          }
                        >
                          {sub.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
              {isSuperAdmin && (
                <li>
                  <NavLink
                    to="/admin/pelanggan"
                    onClick={() => setMobileOpen(false)}
                    title="Pelanggan"
                    className={linkClass}
                  >
                    <Users size={20} className="sb-icon" />
                    <span className="sb-label">Pelanggan</span>
                  </NavLink>
                </li>
              )}
              <li>
                <NavLink
                  to="/admin/promo"
                  onClick={() => setMobileOpen(false)}
                  title="Promo"
                  className={linkClass}
                >
                  <Tag size={20} className="sb-icon" />
                  <span className="sb-label">Promo</span>
                </NavLink>
              </li>
            </ul>
          </div>

          <div className="sb-group">
            <h2>Lainnya</h2>
            <ul>
              {isSuperAdmin && (
                <li>
                  <NavLink
                    to="/admin/history"
                    onClick={() => setMobileOpen(false)}
                    title="Laporan"
                    className={linkClass}
                  >
                    <BarChart3 size={20} className="sb-icon" />
                    <span className="sb-label">Laporan</span>
                  </NavLink>
                </li>
              )}
              <li>
                <NavLink
                  to="/admin/pengaturan"
                  onClick={() => setMobileOpen(false)}
                  title="Pengaturan"
                  className={linkClass}
                >
                  <SlidersHorizontal size={20} className="sb-icon" />
                  <span className="sb-label">Pengaturan</span>
                </NavLink>
              </li>
            </ul>
          </div>
        </nav>

        {/* 3. Bagian bawah */}
        <div className="sb-foot">
          <button
            type="button"
            onClick={toggleTheme}
            className="sb-link"
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          >
            {theme === 'dark' ? (
              <Sun size={20} className="sb-icon" />
            ) : (
              <Moon size={20} className="sb-icon" />
            )}
            <span className="sb-label">
              {theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            </span>
          </button>

          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="sb-link"
            title="Lihat website"
          >
            <Globe size={20} className="sb-icon" />
            <span className="sb-label">Lihat website</span>
          </Link>

          <div className="sb-profile">
            <span className="sb-avatar" aria-hidden="true">
              {user?.initials || 'A'}
            </span>
            <span className="sb-who">
              <strong>{user?.fullName || user?.username || 'Admin Sreang'}</strong>
              <span>Pemilik toko</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="sb-link sb-logout disabled:cursor-not-allowed disabled:opacity-65"
            title="Keluar"
          >
            {isLoggingOut ? (
              <Loader2 size={20} className="sb-icon animate-spin" />
            ) : (
              <LogOut size={20} className="sb-icon" />
            )}
            <span className="sb-label">
              {isLoggingOut ? 'Keluar...' : 'Keluar'}
            </span>
          </button>
        </div>
      </aside>

      <div
        className="admin-scrim"
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <main className="admin-main">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="admin-mobile-bar mb-0">
            <button
              type="button"
              className="admin-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
            >
              <Menu size={20} />
            </button>
            <span className="text-sm font-bold text-[var(--ink)]">
              Sreang Florist Admin
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-xs font-semibold text-[var(--ink)] shadow-sm transition hover:border-[#f2c230]"
          >
            {theme === 'dark' ? (
              <>
                <Sun size={16} className="text-[#f2c230]" />
                <span>Mode Terang</span>
              </>
            ) : (
              <>
                <Moon size={16} className="text-[#155f49]" />
                <span>Mode Gelap</span>
              </>
            )}
          </button>
        </div>

        <div key={location.pathname} className="admin-content-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
