import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, ShieldCheck } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useApp } from '../context/useApp';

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
          <label className="auth-label" htmlFor="login-identifier">
            Username / No. HP / Email
          </label>
          <input
            id="login-identifier"
            type="text"
            className="form-input"
            placeholder="cth. 081234567890 atau nama pengguna"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
        </div>

        <div>
          <label className="auth-label" htmlFor="login-password">
            Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              placeholder="Masukkan password"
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
          <div style={{ marginTop: '6px' }}>
            <Link
              to="/forgot-password"
              style={{
                fontSize: '0.78rem',
                color: 'var(--yellow-accent)',
                textDecoration: 'underline',
              }}
            >
              Lupa Password?
            </Link>
          </div>
        </div>

        <button
          type="submit"
          className="btn"
          style={{
            marginTop: '6px',
            backgroundColor: 'transparent',
            borderColor: 'rgba(255,255,255,0.78)',
            color: 'var(--white)',
            width: '100%',
          }}
        >
          Masuk ke Akun
        </button>
      </form>

      {/* Simulasi Pengujian UI */}
      <div
        style={{
          marginTop: '20px',
          paddingTop: '16px',
          borderTop: '1px solid rgba(255,255,255,0.18)',
        }}
      >
        <p
          style={{
            fontSize: '0.74rem',
            textAlign: 'center',
            color: 'rgba(255,255,255,0.75)',
            margin: '0 0 10px',
          }}
        >
          Mode Simulasi Pengujian UI:
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            type="button"
            onClick={() => handleSimulate('customer')}
            className="btn btn-yellow"
            style={{ padding: '9px 10px', fontSize: '0.78rem' }}
          >
            <User size={14} />
            Login Customer
          </button>
          <button
            type="button"
            onClick={() => handleSimulate('admin')}
            className="btn"
            style={{
              padding: '9px 10px',
              fontSize: '0.78rem',
              backgroundColor: 'rgba(255,255,255,0.14)',
              color: 'var(--white)',
              borderColor: 'rgba(255,255,255,0.3)',
            }}
          >
            <ShieldCheck size={14} />
            Login Admin
          </button>
        </div>
      </div>

      <p
        style={{
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'rgba(255,255,255,0.8)',
          margin: '18px 0 0',
        }}
      >
        Belum memiliki akun Sreang?{' '}
        <Link
          to="/register"
          style={{ color: 'var(--yellow-accent)', fontWeight: 600, textDecoration: 'underline' }}
        >
          Daftar Sekarang
        </Link>
      </p>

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
