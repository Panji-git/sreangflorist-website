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
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              backgroundColor: 'rgba(248, 201, 20, 0.2)',
              color: 'var(--yellow-accent)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 14px',
            }}
          >
            <MailCheck size={28} />
          </div>
          <p style={{ fontSize: '0.88rem', margin: '0 0 18px', lineHeight: 1.6 }}>
            Instruksi reset password telah dikirim ke{' '}
            <strong style={{ color: 'var(--yellow-accent)' }}>{email}</strong>.
          </p>
          <Link
            to="/reset-password"
            className="btn btn-yellow"
            style={{ width: '100%' }}
          >
            Lanjut Buat Password Baru
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label
              htmlFor="forgot-email"
              style={{
                display: 'block',
                fontSize: '0.78rem',
                fontWeight: 500,
                color: 'rgba(255,255,255,0.9)',
                marginBottom: '6px',
              }}
            >
              Alamat Email Terdaftar
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              className="form-input"
              placeholder="nadia@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-yellow" style={{ width: '100%' }}>
            Kirim Tautan Reset
          </button>
        </form>
      )}

      <p
        style={{
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'rgba(255,255,255,0.8)',
          margin: '18px 0 0',
        }}
      >
        Ingat password Anda?{' '}
        <Link
          to="/login"
          style={{ color: 'var(--yellow-accent)', fontWeight: 600, textDecoration: 'underline' }}
        >
          Kembali ke Login
        </Link>
      </p>
    </AuthLayout>
  );
}
