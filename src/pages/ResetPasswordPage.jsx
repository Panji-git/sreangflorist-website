import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Mohon masukkan email akun Anda.');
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
    setDone(true);
  };

  return (
    <AuthLayout
      title="Buat Password Baru"
      subtitle="Atur ulang kata sandi akun Sreang Florist Anda"
    >
      {done ? (
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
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
            <CheckCircle2 size={28} />
          </div>
          <p style={{ fontSize: '0.88rem', margin: '0 0 18px', lineHeight: 1.6 }}>
            Password untuk <strong>{email}</strong> berhasil diperbarui. Silakan masuk dengan password baru Anda.
          </p>
          <Link to="/login" className="btn btn-yellow" style={{ width: '100%' }}>
            Masuk Sekarang
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {error && (
            <div
              style={{
                backgroundColor: 'rgba(188, 32, 64, 0.22)',
                border: '1px solid rgba(255, 190, 200, 0.5)',
                color: '#FFE4E8',
                padding: '10px 12px',
                borderRadius: '10px',
                fontSize: '0.8rem',
              }}
            >
              {error}
            </div>
          )}

          <div>
            <label className="auth-label" htmlFor="reset-email">
              Alamat Email
            </label>
            <input
              id="reset-email"
              type="email"
              className="form-input"
              placeholder="nadia@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="auth-label" htmlFor="reset-pass">
              Password Baru
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="reset-pass"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Minimal 8 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{ paddingRight: '42px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Tampilkan password"
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#54645D',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="auth-label" htmlFor="reset-confirm">
              Konfirmasi Password Baru
            </label>
            <input
              id="reset-confirm"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              placeholder="Ulangi password baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-yellow" style={{ width: '100%', marginTop: '4px' }}>
            Simpan Password Baru
          </button>
        </form>
      )}

      <style>{`
        .auth-label {
          display: block;
          font-size: 0.78rem;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 5px;
        }
      `}</style>
    </AuthLayout>
  );
}
