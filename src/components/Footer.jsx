import { useState } from 'react';
import {
  Camera,
  Clock,
  Headphones,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import photo1 from '../assets/images/1.webp';
import photo2 from '../assets/images/2.webp';
import photo3 from '../assets/images/3.webp';
import './Footer.css';

function InstagramIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.76a8.18 8.18 0 0 0 4.78 1.52V6.84a4.82 4.82 0 0 1-1.02-.15z" />
    </svg>
  );
}

function PolaroidCard({ src, alt, caption, modifierClass }) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`footer__polaroid ${modifierClass}`}>
      <div className="footer__polaroid-frame">
        {hasError ? (
          <div className="footer__polaroid-placeholder">
            <Camera size={24} aria-hidden="true" />
            <span>Sreang Florist</span>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            width="240"
            height="320"
            loading="lazy"
            decoding="async"
            className="footer__polaroid-img"
            onError={() => setHasError(true)}
          />
        )}
      </div>
      {caption && (
        <figcaption className="footer__polaroid-caption">{caption}</figcaption>
      )}
    </figure>
  );
}

export default function Footer({ photoSrc = photo1 }) {
  const { storeSettings } = useApp();

  const whatsappUrl = `https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(
    'Halo Sreang Florist, saya ingin berkonsultasi dan memesan rangkaian bunga.'
  )}`;

  const googleMapsUrl = 'https://maps.google.com/?q=-7.157189,113.473854';

  return (
    <footer id="kontak" className="footer">
      <div className="footer__container">
        <div className="footer__main">
          <div className="footer__content">
            {/* Intro */}
            <header className="footer__intro">
              <p className="footer__eyebrow">Hubungi Kami</p>
              <h2 className="footer__tagline">{storeSettings.tagline}</h2>
              <p className="footer__description">
                Sampaikan kebutuhan bunga Anda kepada tim {storeSettings.name}, dan
                biarkan kami menyiapkan rangkaian terbaik untuk Anda.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__cta"
              >
                <MessageCircle size={18} aria-hidden="true" />
                Chat WhatsApp
              </a>
            </header>

            {/* Info toko */}
            <ul className="footer__info-list">
              <li className="footer__info-item">
                <span className="footer__icon-circle" aria-hidden="true">
                  <MapPin size={20} />
                </span>
                <div className="footer__info-body">
                  <h3 className="footer__info-title">Lokasi</h3>
                  <p className="footer__info-text">{storeSettings.address}</p>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer__maps-link"
                  >
                    Buka di Google Maps
                  </a>
                </div>
              </li>

              <li className="footer__info-item">
                <span className="footer__icon-circle" aria-hidden="true">
                  <Clock size={20} />
                </span>
                <div className="footer__info-body">
                  <h3 className="footer__info-title">Jam operasional</h3>
                  <p className="footer__info-text">{storeSettings.hours}</p>
                </div>
              </li>

              <li className="footer__info-item">
                <span className="footer__icon-circle" aria-hidden="true">
                  <Headphones size={20} />
                </span>
                <div className="footer__info-body">
                  <h3 className="footer__info-title">Layanan online</h3>
                  <p className="footer__info-text">
                    Konsultasi dan pemesanan lewat WhatsApp{' '}
                    {storeSettings.whatsappDisplay}
                  </p>
                </div>
              </li>
            </ul>

            {/* Media sosial */}
            <div className="footer__social">
              <p className="footer__social-title">Ikuti kami</p>
              <div className="footer__social-list">
                <a
                  href={storeSettings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__social-pill"
                >
                  <span className="footer__social-icon" aria-hidden="true">
                    <InstagramIcon />
                  </span>
                  <span className="footer__social-meta">
                    <span className="footer__social-platform">Instagram</span>
                    <span className="footer__social-handle">
                      {storeSettings.instagramHandle}
                    </span>
                  </span>
                </a>

                <a
                  href={storeSettings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__social-pill"
                >
                  <span className="footer__social-icon" aria-hidden="true">
                    <TikTokIcon />
                  </span>
                  <span className="footer__social-meta">
                    <span className="footer__social-platform">TikTok</span>
                    <span className="footer__social-handle">
                      {storeSettings.tiktokHandle}
                    </span>
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Foto */}
          <div className="footer__photo">
            <div className="footer__polaroid-stack">
              <PolaroidCard
                src={photo3}
                alt="Koleksi bunga segar pilihan di toko Sreang Florist"
                caption="Bunga segar pilihan"
                modifierClass="footer__polaroid--back-left"
              />
              <PolaroidCard
                src={photo2}
                alt="Proses merangkai buket bunga di Sreang Florist"
                caption="Dirangkai dengan hati"
                modifierClass="footer__polaroid--back-right"
              />
              <PolaroidCard
                src={photoSrc}
                alt="Pemilik Sreang Florist melayani pelanggan dan merangkai bunga segar"
                modifierClass="footer__polaroid--front"
              />
            </div>
          </div>
        </div>

        {/* Baris bawah */}
        <div className="footer__bottom">
          <p className="footer__copyright">
            © 2026 Sreang Florist. Seluruh hak cipta dilindungi.
          </p>
          <p className="footer__credit">
            Made with care in Pamekasan, Madura
          </p>
        </div>
      </div>
    </footer>
  );
}
