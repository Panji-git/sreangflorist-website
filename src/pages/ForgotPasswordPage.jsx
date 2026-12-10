import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Mail, MailCheck } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useApp } from '../context/useApp';
import { requestPasswordResetOtp } from '../services/supabaseDataService';

export default function ForgotPasswordPage() {
  const { showToast } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await requestPasswordResetOtp(email);
      if (!res.ok) {
        setError(res.message);
        showToast(res.message, 'error');
        return;
      }
      setSent(true);
      showToast(`Kode OTP telah dikirim ke ${email.trim().toLowerCase()}.`, 'success');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Lupa Password"
      subtitle="Masukkan email terdaftar Anda untuk menerima kode OTP"
    >
      {sent ? (
        <div className="py-2 text-center">
          <div className="mx-auto mb-3.5 grid h-14 w-14 place-items-center rounded-full bg-sreang-yellow/20 text-sreang-yellow">
            <MailCheck size={28} />
          </div>
          <p className="mb-4 text-sm leading-relaxed">
            Kode OTP 6 digit telah dikirim ke{' '}
            <strong className="text-sreang-yellow">{email.trim().toLowerCase()}</strong>.
            Silakan cek kotak masuk atau folder spam Anda.
          </p>
          <Link
            to={`/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`}
            className="inline-flex w-full items-center justify-center rounded-full bg-sreang-yellow px-5 py-2.5 text-sm font-semibold text-sreang-ink transition hover:brightness-95"
          >
            Masukkan Kode OTP & Password Baru
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="rounded-xl border border-rose-300/50 bg-sreang-red/25 px-3 py-2.5 text-xs text-rose-100">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-xs font-medium text-white/90"
            >
              Alamat Email Terdaftar
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
              />
              <input
                id="forgot-email"
                type="email"
                required
                className="w-full rounded-xl border border-[#D6E0DB] bg-white py-2.5 pl-10 pr-3.5 text-sm text-sreang-ink placeholder:text-slate-400 focus:border-sreang-yellow focus:outline-none focus:ring-2 focus:ring-sreang-yellow/35"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sreang-yellow px-5 py-2.5 text-sm font-semibold text-sreang-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? 'Mengirim OTP...' : 'Kirim Kode OTP ke Email'}
          </button>
        </form>
      )}

      <p className="mt-4 text-center text-xs text-white/80">
        Ingat password Anda?{' '}
        <Link to="/login" className="font-semibold text-sreang-yellow underline">
          Kembali ke Login
        </Link>
      </p>
    </AuthLayout>
  );
}
