import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import logoImg from '../assets/refrence/LOGO.png';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - 72px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '36px 16px',
        background:
          'radial-gradient(circle at top right, rgba(110, 201, 172, 0.18), transparent 45%), var(--cream-bg)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: 'var(--green-primary)',
          color: 'var(--white)',
          borderRadius: '24px',
          padding: '32px 28px',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <img
            src={logoImg}
            alt="Sreang Florist"
            style={{ height: '48px', margin: '0 auto 12px' }}
          />
          {title && (
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.45rem',
                fontWeight: 400,
                margin: '0 0 4px',
                color: 'var(--white)',
              }}
            >
              {title}
            </h1>
          )}
          {subtitle && (
            <p
              style={{
                fontSize: '0.82rem',
                color: 'rgba(255, 255, 255, 0.78)',
                margin: 0,
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {children}
      </div>

      <Link
        to="/"
        style={{
          marginTop: '18px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.85rem',
          fontWeight: 600,
          color: 'var(--green-primary)',
        }}
      >
        <ArrowLeft size={16} />
        Kembali ke Beranda
      </Link>
    </div>
  );
}
