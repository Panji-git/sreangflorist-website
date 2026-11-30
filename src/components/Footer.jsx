import { Headphones, MapPin, Store } from 'lucide-react';
import { ADMIN_WHATSAPP, STORE_INFO } from '../data/mockData';

export default function Footer() {
  return (
    <footer
      id="kontak"
      style={{
        backgroundColor: 'var(--green-primary)',
        color: 'var(--white)',
        padding: '64px 0 48px',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        <div style={{ maxWidth: '640px' }}>
          <p
            style={{
              color: 'var(--yellow-accent)',
              fontWeight: 600,
              fontSize: '1.05rem',
              margin: '0 0 10px',
            }}
          >
            Hubungi Kami
          </p>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontStyle: 'italic',
              fontSize: 'clamp(1.75rem, 3vw, 2.3rem)',
              fontWeight: 400,
              margin: '0 0 12px',
              color: 'var(--white)',
            }}
          >
            {STORE_INFO.tagline}
          </h2>
          <p
            style={{
              color: 'rgba(255, 255, 255, 0.88)',
              fontSize: '0.96rem',
              margin: '0 0 28px',
              lineHeight: 1.65,
            }}
          >
            Proses pemesanan praktis dengan sentuhan rangkaian yang manis dan
            berkesan. Sampaikan kebutuhan bunga Anda kepada tim Sreang Florist,
            dan biarkan kami menyiapkan kejutan terbaik untuk Anda.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <a
              href={`https://wa.me/${ADMIN_WHATSAPP}`}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '14px' }}
            >
              <span className="footer-icon-circle">
                <Headphones size={20} color="#155F49" />
              </span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>
                  Layanan Online
                </div>
                <div style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.82)' }}>
                  Melayani konsultasi online melalui WhatsApp ({STORE_INFO.whatsappDisplay})
                </div>
              </div>
            </a>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span className="footer-icon-circle">
                <MapPin size={20} color="#155F49" />
              </span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>Lokasi</div>
                <div style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.82)' }}>
                  {STORE_INFO.address}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span className="footer-icon-circle">
                <Store size={20} color="#155F49" />
              </span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>
                  Jam Operasional
                </div>
                <div style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.82)' }}>
                  {STORE_INFO.hours}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: '44px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.16)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.82rem',
            color: 'rgba(255, 255, 255, 0.72)',
          }}
        >
          <span>© 2026 Sreang Florist. Seluruh hak cipta dilindungi.</span>
          <span>Made with care in Pamekasan, Madura</span>
        </div>
      </div>

      <style>{`
        .footer-icon-circle {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background-color: var(--yellow-accent);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
      `}</style>
    </footer>
  );
}
