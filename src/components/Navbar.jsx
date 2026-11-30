import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ShieldCheck } from 'lucide-react';
import logoImg from '../assets/refrence/LOGO.png';
import { useApp } from '../context/useApp';

export default function Navbar() {
  const { user, activeCartCount, activeAdminCount, logout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  const handleSectionClick = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: 'var(--green-primary)',
        color: 'var(--white)',
        boxShadow: '0 4px 16px rgba(15, 71, 54, 0.16)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '72px',
          gap: '16px',
        }}
      >
        <Link
          to={isAdmin ? '/admin/orders' : '/'}
          onClick={() => setMenuOpen(false)}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}
        >
          <img
            src={logoImg}
            alt="Sreang Florist"
            style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
          />
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="nav-desktop"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {isAdmin ? (
            <>
              <NavLink
                to="/admin/orders"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                List Pesanan
                {activeAdminCount > 0 && (
                  <span className="nav-badge">{activeAdminCount}</span>
                )}
              </NavLink>
              <NavLink
                to="/admin/history"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                Riwayat Pesanan
              </NavLink>
              <NavLink
                to="/"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                Katalog Publik
              </NavLink>
            </>
          ) : (
            <>
              <button
                type="button"
                className="nav-pill"
                onClick={() => handleSectionClick('beranda')}
              >
                Beranda
              </button>
              <button
                type="button"
                className="nav-pill"
                onClick={() => handleSectionClick('katalog')}
              >
                Katalog
              </button>
              <NavLink
                to="/keranjang"
                className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}
              >
                Keranjang
                {activeCartCount > 0 && (
                  <span className="nav-badge">{activeCartCount}</span>
                )}
              </NavLink>
              <button
                type="button"
                className="nav-pill"
                onClick={() => handleSectionClick('keunggulan')}
              >
                Keunggulan
              </button>
              <button
                type="button"
                className="nav-pill"
                onClick={() => handleSectionClick('kontak')}
              >
                Kontak
              </button>
            </>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div
          className="nav-desktop"
          style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
        >
          {user ? (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  padding: '5px 12px 5px 6px',
                  borderRadius: '9999px',
                }}
              >
                <span
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--white)',
                    color: 'var(--green-primary)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  {user.initials}
                </span>
                <div style={{ lineHeight: 1.15 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                    {user.username}
                  </div>
                  <div
                    style={{
                      fontSize: '0.68rem',
                      color: 'var(--yellow-accent)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                    }}
                  >
                    {isAdmin && <ShieldCheck size={11} />}
                    {isAdmin ? 'Admin' : 'Customer'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  border: 'none',
                  color: 'var(--white)',
                  borderRadius: '9999px',
                  padding: '8px 12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                <LogOut size={15} />
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                style={{
                  color: 'var(--white)',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  padding: '8px 14px',
                }}
              >
                Masuk
              </Link>
              <Link
                to="/register"
                style={{
                  backgroundColor: 'var(--white)',
                  color: 'var(--green-primary)',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  padding: '8px 22px',
                  borderRadius: '9999px',
                }}
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="nav-mobile-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          style={{
            background: 'rgba(255,255,255,0.14)',
            border: 'none',
            color: 'var(--white)',
            borderRadius: '10px',
            padding: '8px',
            cursor: 'pointer',
            display: 'none',
          }}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div
          className="nav-mobile-drawer"
          style={{
            backgroundColor: 'var(--green-dark)',
            padding: '14px 20px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {isAdmin ? (
            <>
              <Link to="/admin/orders" className="nav-pill" onClick={() => setMenuOpen(false)}>
                List Pesanan ({activeAdminCount})
              </Link>
              <Link to="/admin/history" className="nav-pill" onClick={() => setMenuOpen(false)}>
                Riwayat Pesanan
              </Link>
              <Link to="/" className="nav-pill" onClick={() => setMenuOpen(false)}>
                Katalog Publik
              </Link>
            </>
          ) : (
            <>
              <button type="button" className="nav-pill" onClick={() => handleSectionClick('beranda')}>
                Beranda
              </button>
              <button type="button" className="nav-pill" onClick={() => handleSectionClick('katalog')}>
                Katalog
              </button>
              <Link to="/keranjang" className="nav-pill" onClick={() => setMenuOpen(false)}>
                Keranjang ({activeCartCount})
              </Link>
              <button type="button" className="nav-pill" onClick={() => handleSectionClick('keunggulan')}>
                Keunggulan
              </button>
              <button type="button" className="nav-pill" onClick={() => handleSectionClick('kontak')}>
                Kontak
              </button>
            </>
          )}

          <div
            style={{
              borderTop: '1px solid rgba(255,255,255,0.15)',
              paddingTop: '12px',
              marginTop: '6px',
              display: 'flex',
              gap: '10px',
            }}
          >
            {user ? (
              <button type="button" onClick={handleLogout} className="btn btn-yellow" style={{ width: '100%' }}>
                Keluar ({user.username})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="btn"
                  style={{
                    flex: 1,
                    borderColor: 'rgba(255,255,255,0.5)',
                    color: 'var(--white)',
                  }}
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="btn btn-yellow"
                  style={{ flex: 1 }}
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        .nav-pill {
          position: relative;
          background: transparent;
          border: none;
          color: rgba(255, 255, 255, 0.9);
          font-size: 0.9rem;
          font-weight: 500;
          padding: 8px 16px;
          border-radius: 9999px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: background-color 0.2s, color 0.2s;
          text-align: left;
        }
        .nav-pill:hover,
        .nav-pill.active {
          background-color: rgba(0, 0, 0, 0.18);
          color: #ffffff;
          font-weight: 600;
        }
        .nav-badge {
          background-color: var(--red-berry);
          color: #ffffff;
          font-size: 0.7rem;
          font-weight: 700;
          min-width: 19px;
          height: 19px;
          border-radius: 9999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0 5px;
        }
        @media (max-width: 900px) {
          .nav-desktop {
            display: none !important;
          }
          .nav-mobile-btn {
            display: inline-flex !important;
          }
        }
      `}</style>
    </header>
  );
}
