import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import logoImg from '../assets/refrence/LOGO.png';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div
      className="flex min-h-[calc(100vh-72px)] flex-col items-center justify-center bg-sreang-cream px-4 py-9"
      style={{
        backgroundImage:
          'radial-gradient(circle at top right, rgba(110, 201, 172, 0.2), transparent 45%)',
      }}
    >
      <div className="w-full max-w-[430px] rounded-3xl bg-sreang-green px-7 py-8 text-white shadow-2xl shadow-sreang-green-dark/25">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-44 items-center justify-center overflow-hidden">
            <img
              src={logoImg}
              alt="Sreang Florist"
              className="h-44 w-44 max-w-none object-cover"
            />
          </div>
          {title && (
            <h1 className="mb-1 font-serif text-2xl font-normal text-white">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="text-xs text-white/80">{subtitle}</p>
          )}
        </div>

        {children}
      </div>

      <Link
        to="/"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sreang-green hover:underline"
      >
        <ArrowLeft size={16} />
        Kembali ke Beranda
      </Link>
    </div>
  );
}
