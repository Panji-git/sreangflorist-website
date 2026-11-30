import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, ShieldCheck } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useApp } from '../context/useApp';

const inputClass =
  'w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink placeholder:text-slate-400 focus:border-sreang-yellow focus:outline-none focus:ring-2 focus:ring-sreang-yellow/35';

export default function LoginPage() {
  const { login, simulateLogin } = useApp();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Mohon lengkapi Username / No. HP / Email dan password.');
      return;
    }

    const res = login({ identifier, password });
    if (!res.ok) {
      setError(res.message);
      return;
    }

    navigate(res.user.role === 'admin' ? '/admin/orders' : '/');
  };

  const handleSimulate = (role) => {
    const loggedInUser = simulateLogin(role);
    navigate(loggedInUser.role === 'admin' ? '/admin/orders' : '/');
  };

  return (
    <AuthLayout
      title="Masuk ke Akun"
      subtitle="Gunakan Username, No. HP, atau Email terdaftar"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {error && (
          <div className="rounded-xl border border-rose-300/50 bg-sreang-red/25 px-3 py-2.5 text-xs text-rose-100">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="login-identifier"
            className="mb-1.5 block text-xs font-medium text-white/90"
          >
            Username / No. HP / Email
          </label>
          <input
            id="login-identifier"
            type="text"
            className={inputClass}
            placeholder="cth. 081234567890 atau nama pengguna"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-medium text-white/90"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`${inputClass} pr-10`}
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label="Tampilkan password"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-sreang-muted hover:text-sreang-ink"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="mt-1.5">
            <Link
              to="/forgot-password"
              className="text-xs text-sreang-yellow underline hover:text-yellow-300"
            >
              Lupa Password?
            </Link>
          </div>
        </div>

        <button
          type="submit"
          className="mt-1.5 w-full cursor-pointer rounded-full border border-white/80 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-sreang-green"
        >
          Masuk ke Akun
        </button>
      </form>

      {/* Simulasi Pengujian UI */}
      <div className="mt-5 border-t border-white/20 pt-4">
        <p className="mb-2.5 text-center text-[11px] text-white/75">
          Mode Simulasi Pengujian UI:
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleSimulate('customer')}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-sreang-yellow px-3 py-2 text-xs font-semibold text-sreang-ink transition hover:brightness-95"
          >
            <User size={14} />
            Login Customer
          </button>
          <button
            type="button"
            onClick={() => handleSimulate('admin')}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
          >
            <ShieldCheck size={14} />
            Login Admin
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-white/80">
        Belum memiliki akun Sreang?{' '}
        <Link
          to="/register"
          className="font-semibold text-sreang-yellow underline"
        >
          Daftar Sekarang
        </Link>
      </p>
    </AuthLayout>
  );
}
