import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useApp } from '../context/useApp';

export default function RegisterPage() {
  const { register } = useApp();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !phone.trim() || !email.trim() || !password) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    register({ username, phone, email, password });
    navigate('/');
  };

  return (
    <AuthLayout
      title="Daftar Akun Baru"
      subtitle="Bergabung dengan Sreang Florist untuk pemesanan lebih mudah"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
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
          <label className="auth-label" htmlFor="reg-username">
            USERNAME / NAMA LENGKAP
          </label>
          <input
            id="reg-username"
            type="text"
            className="form-input"
            placeholder="cth. Nadia Saraswati"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div>
          <label className="auth-label" htmlFor="reg-phone">
            NO. HP / WHATSAPP
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 12px',
                backgroundColor: 'var(--white)',
                color: 'var(--ink)',
                borderRadius: '12px',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              +62
            </span>
            <input
              id="reg-phone"
              type="tel"
              className="form-input"
              placeholder="812 3456 7890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="auth-label" htmlFor="reg-email">
            ALAMAT EMAIL
          </label>
          <input
            id="reg-email"
            type="email"
            className="form-input"
            placeholder="nadia@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="auth-label" htmlFor="reg-password">
              PASSWORD
            </label>
            <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)' }}>
              Min. 8 karakter
            </span>
          </div>
          <div style={{ position: 'relative' }}>
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

        <button
          type="submit"
          className="btn"
          style={{
            marginTop: '8px',
            backgroundColor: 'transparent',
            borderColor: 'rgba(255,255,255,0.78)',
            color: 'var(--white)',
            width: '100%',
          }}
        >
          DAFTAR
        </button>
      </form>

      <p
        style={{
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'rgba(255,255,255,0.8)',
          margin: '18px 0 0',
        }}
      >
        Sudah memiliki akun Sreang?{' '}
        <Link
          to="/login"
          style={{ color: 'var(--yellow-accent)', fontWeight: 600, textDecoration: 'underline' }}
        >
          Masuk Sekarang
        </Link>
      </p>

      <style>{`
        .auth-label {
          display: block;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 5px;
        }
      `}</style>
    </AuthLayout>
  );
}
