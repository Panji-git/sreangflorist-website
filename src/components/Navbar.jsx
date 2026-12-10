import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ShieldCheck, Sun, Moon, Loader2 } from 'lucide-react';
import logoImg from '../assets/refrence/LOGO.png';
import { useApp } from '../context/useApp';

export default function Navbar() {
  const { user, activeCartCount, activeAdminCount, logout, theme, toggleTheme } =
    useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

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

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      setMenuOpen(false);
      navigate('/');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm transition cursor-pointer ${isActive
      ? 'bg-black/20 font-semibold text-white'
      : 'font-medium text-white/90 hover:bg-black/15 hover:text-white'
    }`;

  const navBtnClass =
    'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-black/15 hover:text-white cursor-pointer text-left';

  return (
    <header className="sticky top-0 z-50 bg-sreang-green text-white shadow-md shadow-sreang-green-dark/20">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link
          to={isAdmin ? '/admin/orders' : '/'}
          onClick={() => setMenuOpen(false)}
          className="flex h-16 w-40 shrink-0 items-center justify-center overflow-hidden justify-self-start"
        >
          <img
            src={logoImg}
            alt="Sreang Florist"
            width="176"
            height="176"
            decoding="async"
            className="h-44 w-44 max-w-none object-cover"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1.5 justify-self-center lg:flex">
          {isAdmin ? (
            <>
              <NavLink to="/admin/orders" className={navLinkClass}>
                List Pesanan
                {activeAdminCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sreang-red px-1.5 text-[11px] font-bold text-white">
                    {activeAdminCount}
                  </span>
                )}
              </NavLink>
              <NavLink to="/admin/history" className={navLinkClass}>
                Riwayat Pesanan
              </NavLink>
              <NavLink to="/" className={navLinkClass}>
                Katalog Publik
              </NavLink>
            </>
          ) : (
            <>
                <NavLink to="/" end className={navLinkClass}>
                  Beranda
              </NavLink>
              <NavLink to="/katalog" className={navLinkClass}>
                Katalog
            </NavLink>
          {user?.role === 'customer' && (
            <NavLink to="/keranjang" className={navLinkClass}>
              Keranjang
              {activeCartCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sreang-red px-1.5 text-[11px] font-bold text-white">
                  {activeCartCount}
                </span>
              )}
            </NavLink>
          )}
          <button
            type="button"
            className={navBtnClass}
            onClick={() => handleSectionClick('keunggulan')}
          >
            Keunggulan
          </button>
          <button
            type="button"
            className={navBtnClass}
            onClick={() => handleSectionClick('kontak')}
          >
            Kontak
          </button>
        </>
          )}
      </nav>

      {/* Desktop Auth Actions */}
      <div className="hidden items-center gap-2.5 justify-self-end lg:flex">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
        >
          {theme === 'dark' ? (
            <Sun size={17} className="text-sreang-yellow" />
          ) : (
            <Moon size={17} />
          )}
        </button>
        {user ? (
          <>
            {isAdmin ? (
              <Link
                to="/admin/dashboard"
                title="Kembali ke Dashboard Admin"
                className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-white/15 py-1 pl-1.5 pr-3.5 transition hover:bg-white/25"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-sreang-green">
                  {user.initials}
                </span>
                <div className="leading-tight">
                  <div className="max-w-[130px] truncate text-xs font-semibold text-white">
                    {user.fullName || user.username}
                  </div>
                  <div className="flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-sreang-yellow">
                    <ShieldCheck size={11} className="shrink-0" />
                    <span>{user.role === 'super_admin' ? 'Super Admin' : 'Admin'}</span>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-white/15 py-1 pl-1.5 pr-3.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-sreang-green">
                  {user.initials}
                </span>
                <div className="leading-tight">
                  <div className="max-w-[130px] truncate text-xs font-semibold text-white">
                    {user.fullName || user.username}
                  </div>
                  <div className="whitespace-nowrap text-[11px] font-medium text-sreang-yellow">
                    Customer
                  </div>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isLoggingOut ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <LogOut size={15} />
              )}
              {isLoggingOut ? 'Keluar...' : 'Keluar'}
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="px-3.5 py-2 text-sm font-semibold text-white transition hover:text-sreang-yellow"
            >
              Masuk
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-white px-5 py-2 text-sm font-bold text-sreang-green transition hover:bg-sreang-yellow hover:text-sreang-ink"
            >
              Daftar
            </Link>
          </>
        )}
      </div>

      {/* Mobile Menu Button */}
      <div className="flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          className="inline-flex cursor-pointer rounded-xl bg-white/15 p-2 text-white"
        >
          {theme === 'dark' ? (
            <Sun size={20} className="text-sreang-yellow" />
          ) : (
            <Moon size={20} />
          )}
        </button>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="inline-flex cursor-pointer rounded-xl bg-white/15 p-2 text-white"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </div>

      {/* Mobile Dropdown */ }
  {
    menuOpen && (
      <div className="flex flex-col gap-1.5 bg-sreang-green-dark px-5 pb-5 pt-3 lg:hidden">
        {isAdmin ? (
          <>
            <Link to="/admin/orders" className={navBtnClass} onClick={() => setMenuOpen(false)}>
              List Pesanan ({activeAdminCount})
            </Link>
            <Link to="/admin/history" className={navBtnClass} onClick={() => setMenuOpen(false)}>
              Riwayat Pesanan
            </Link>
            <Link to="/" className={navBtnClass} onClick={() => setMenuOpen(false)}>
              Katalog Publik
            </Link>
          </>
        ) : (
          <>
              <Link to="/" className={navBtnClass} onClick={() => setMenuOpen(false)}>
                Beranda
            </Link>
            <Link to="/katalog" className={navBtnClass} onClick={() => setMenuOpen(false)}>
              Katalog
          </Link>
        {user?.role === 'customer' && (
          <Link to="/keranjang" className={navBtnClass} onClick={() => setMenuOpen(false)}>
            Keranjang ({activeCartCount})
          </Link>
        )}
        <button type="button" className={navBtnClass} onClick={() => handleSectionClick('keunggulan')}>
          Keunggulan
        </button>
        <button type="button" className={navBtnClass} onClick={() => handleSectionClick('kontak')}>
          Kontak
        </button>
      </>
    )
  }

  <div className="mt-2 flex flex-col gap-2.5 border-t border-white/15 pt-3">
    {user ? (
      <>
        {isAdmin && (
          <Link
            to="/admin/dashboard"
            onClick={() => setMenuOpen(false)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/40 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <ShieldCheck size={16} />
            Kembali ke Dashboard
          </Link>
        )}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sreang-yellow px-4 py-2.5 text-sm font-semibold text-sreang-ink disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isLoggingOut && <Loader2 size={16} className="animate-spin" />}
          {isLoggingOut ? 'Keluar...' : `Keluar (${user.fullName || user.username})`}
        </button>
      </>
    ) : (
      <div className="flex gap-2.5">
        <Link
          to="/login"
          onClick={() => setMenuOpen(false)}
          className="flex-1 rounded-full border border-white/50 px-4 py-2.5 text-center text-sm font-semibold text-white"
        >
          Masuk
        </Link>
        <Link
          to="/register"
          onClick={() => setMenuOpen(false)}
          className="flex-1 rounded-full bg-sreang-yellow px-4 py-2.5 text-center text-sm font-semibold text-sreang-ink"
        >
          Daftar
        </Link>
      </div>
    )}
  </div>
        </div >
      )
}
    </header >
  );
}
