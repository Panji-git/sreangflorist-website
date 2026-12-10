import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import OtpInput from '../components/OtpInput';
import { useApp } from '../context/useApp';
import { verifyOtpAndResetPassword } from '../services/supabaseDataService';

const inputClass =
  'w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink placeholder:text-slate-400 focus:border-sreang-yellow focus:outline-none focus:ring-2 focus:ring-sreang-yellow/35';

export default function ResetPasswordPage() {
  const { showToast } = useApp();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Mohon masukkan email akun Anda.');
      return;
    }
    if (!otp.trim() || otp.trim().length < 6) {
      setError('Mohon masukkan kode OTP 6 digit dari email Anda.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password tidak sama.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyOtpAndResetPassword({
        email,
        otp,
        newPassword,
      });
      if (!res.ok) {
        setError(res.message);
        showToast(res.message, 'error');
        return;
      }
      setDone(true);
      showToast('Password berhasil diperbarui! Silakan login kembali.', 'success');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Verifikasi OTP & Password Baru"
      subtitle="Masukkan kode OTP dari email untuk mengatur ulang password"
    >
      {done ? (
        <div className="py-2 text-center">
          <div className="mx-auto mb-3.5 grid h-14 w-14 place-items-center rounded-full bg-sreang-yellow/20 text-sreang-yellow">
            <CheckCircle2 size={28} />
          </div>
          <p className="mb-4 text-sm leading-relaxed">
            Password untuk <strong>{email}</strong> berhasil diperbarui. Silakan
            masuk dengan password baru Anda.
          </p>
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center rounded-full bg-sreang-yellow px-5 py-2.5 text-sm font-semibold text-sreang-ink transition hover:brightness-95"
          >
            Masuk Sekarang
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && (
            <div className="rounded-xl border border-rose-300/50 bg-sreang-red/25 px-3 py-2.5 text-xs text-rose-100">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="reset-email"
              className="mb-1.5 block text-xs font-medium text-white/90"
            >
              Alamat Email
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
              />
              <input
                id="reset-email"
                type="email"
                className={`${inputClass} pl-10`}
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-white/90">
              Kode OTP (6 Digit dari Email)
            </span>
            <OtpInput
              value={otp}
              onChange={setOtp}
              length={6}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label
              htmlFor="reset-pass"
              className="mb-1.5 block text-xs font-medium text-white/90"
            >
              Password Baru
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
              />
              <input
                id="reset-pass"
                type={showPassword ? 'text' : 'password'}
                className={`${inputClass} pl-10 pr-10`}
                placeholder="Masukkan password baru (min. 8 karakter)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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
              htmlFor="reset-confirm"
              className="mb-1.5 block text-xs font-medium text-white/90"
            >
              Konfirmasi Password Baru
            </label>
            <div className="relative">
              <ShieldCheck
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
              />
              <input
                id="reset-confirm"
                type={showPassword ? 'text' : 'password'}
                className={`${inputClass} pl-10`}
                placeholder="Ulangi password baru Anda"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sreang-yellow px-5 py-2.5 text-sm font-semibold text-sreang-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? 'Memverifikasi OTP...' : 'Verifikasi OTP & Simpan Password'}
          </button>
        </form>
      )}

      <p className="mt-4 text-center text-xs text-white/80">
        Belum menerima kode?{' '}
        <Link to="/forgot-password" className="font-semibold text-sreang-yellow underline">
          Kirim Ulang OTP
        </Link>
      </p>
    </AuthLayout>
  );
}
