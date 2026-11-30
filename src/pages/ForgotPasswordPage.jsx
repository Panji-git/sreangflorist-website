import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <AuthLayout
      title="Lupa Password"
      subtitle="Masukkan email Anda untuk menerima tautan reset password"
    >
      {sent ? (
        <div className="py-2 text-center">
          <div className="mx-auto mb-3.5 grid h-14 w-14 place-items-center rounded-full bg-sreang-yellow/20 text-sreang-yellow">
            <MailCheck size={28} />
          </div>
          <p className="mb-4 text-sm leading-relaxed">
            Instruksi reset password telah dikirim ke{' '}
            <strong className="text-sreang-yellow">{email}</strong>.
          </p>
          <Link
            to="/reset-password"
            className="inline-flex w-full items-center justify-center rounded-full bg-sreang-yellow px-5 py-2.5 text-sm font-semibold text-sreang-ink transition hover:brightness-95"
          >
            Lanjut Buat Password Baru
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-xs font-medium text-white/90"
            >
              Alamat Email Terdaftar
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink placeholder:text-slate-400 focus:border-sreang-yellow focus:outline-none focus:ring-2 focus:ring-sreang-yellow/35"
              placeholder="nadia@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full cursor-pointer rounded-full bg-sreang-yellow px-5 py-2.5 text-sm font-semibold text-sreang-ink transition hover:brightness-95"
          >
            Kirim Tautan Reset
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
