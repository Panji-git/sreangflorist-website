import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Heart, Loader2, Lock, User } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useApp } from '../context/useApp';

const inputClass =
  'w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink placeholder:text-slate-400 focus:border-sreang-yellow focus:outline-none focus:ring-2 focus:ring-sreang-yellow/35';

export default function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const authNotice = location.state?.authNotice || '';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Mohon lengkapi Username / No. HP / Email dan password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login({ identifier, password });
      if (!res.ok) {
        setError(res.message);
        return;
      }

      const isStaff = res.user.role === 'admin' || res.user.role === 'super_admin';
      navigate(isStaff ? '/admin/orders' : '/');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Masuk ke Akun"
      subtitle="Gunakan Username, No. HP, atau Email terdaftar"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {authNotice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-sreang-yellow/60 bg-sreang-yellow/20 px-3.5 py-2.5 text-xs leading-relaxed text-yellow-100">
            <Heart size={15} className="mt-0.5 shrink-0 text-sreang-yellow" />
            <span>{authNotice}</span>
          </div>
        )}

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
          <div className="relative">
            <User
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
            />
            <input
              id="login-identifier"
              type="text"
              className={`${inputClass} pl-10`}
              placeholder="Username, No. HP, atau Email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-medium text-white/90"
          >
            Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`${inputClass} pl-10 pr-10`}
              placeholder="Masukkan password Anda"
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
          disabled={isSubmitting}
          className="mt-1.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/80 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-sreang-green disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting && <Loader2 size={16} className="animate-spin" />}
          {isSubmitting ? 'Memproses...' : 'Masuk ke Akun'}
        </button>
      </form>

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
