import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AtSign, Eye, EyeOff, Loader2, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useApp } from '../context/useApp';

const inputClass =
  'w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink placeholder:text-slate-400 focus:border-sreang-yellow focus:outline-none focus:ring-2 focus:ring-sreang-yellow/35';

export default function RegisterPage() {
  const { register } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !username.trim() || !phone.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    if (/\s/.test(username.trim())) {
      setError('Username tidak boleh mengandung spasi.');
      return;
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok dengan password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await register({ fullName, username, phone, email, password });
      if (!res.ok) {
        setError(res.message || 'Pendaftaran gagal.');
        return;
      }
      navigate('/');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Daftar Akun Baru"
      subtitle="Bergabung dengan Sreang Florist untuk pemesanan lebih mudah"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {error && (
          <div className="rounded-xl border border-rose-300/50 bg-sreang-red/25 px-3 py-2.5 text-xs text-rose-100">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="reg-fullname"
            className="mb-1.5 block text-[11px] font-semibold tracking-wider text-white/90"
          >
            NAMA LENGKAP <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <User
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
            />
            <input
              id="reg-fullname"
              type="text"
              className={`${inputClass} pl-10`}
              placeholder="Masukkan nama lengkap Anda"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-username"
            className="mb-1.5 block text-[11px] font-semibold tracking-wider text-white/90"
          >
            USERNAME <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <AtSign
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
            />
            <input
              id="reg-username"
              type="text"
              className={`${inputClass} pl-10`}
              placeholder="username_anda"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-phone"
            className="mb-1.5 block text-[11px] font-semibold tracking-wider text-white/90"
          >
            NO. HP / WHATSAPP <span className="text-rose-400">*</span>
          </label>
          <div className="flex gap-2">
            <span className="inline-flex items-center justify-center rounded-xl bg-white px-3 text-sm font-semibold text-sreang-ink">
              +62
            </span>
            <div className="relative flex-1">
              <Phone
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
              />
              <input
                id="reg-phone"
                type="tel"
                className={`${inputClass} pl-10`}
                placeholder="812 3456 7890"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-[11px] font-semibold tracking-wider text-white/90"
          >
            ALAMAT EMAIL <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <Mail
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
            />
            <input
              id="reg-email"
              type="email"
              className={`${inputClass} pl-10`}
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="reg-password"
              className="text-[11px] font-semibold tracking-wider text-white/90"
            >
              PASSWORD <span className="text-rose-400">*</span>
            </label>
            <span className="text-[11px] text-white/70">Min. 8 karakter</span>
          </div>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
            />
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              className={`${inputClass} pl-10 pr-10`}
              placeholder="Masukkan password (min. 8 karakter)"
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
        </div>

        <div>
          <label
            htmlFor="reg-confirm-password"
            className="mb-1.5 block text-[11px] font-semibold tracking-wider text-white/90"
          >
            KONFIRMASI PASSWORD <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <ShieldCheck
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
            />
            <input
              id="reg-confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              className={`${inputClass} pl-10 pr-10`}
              placeholder="Ulangi password Anda"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label="Tampilkan konfirmasi password"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-sreang-muted hover:text-sreang-ink"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/80 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-sreang-green disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isSubmitting && <Loader2 size={16} className="animate-spin" />}
          {isSubmitting ? 'Mendaftar...' : 'DAFTAR'}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-white/80">
        Sudah memiliki akun Sreang?{' '}
        <Link to="/login" className="font-semibold text-sreang-yellow underline">
          Masuk Sekarang
        </Link>
      </p>
    </AuthLayout>
  );
}
