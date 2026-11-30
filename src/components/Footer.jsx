import { Headphones, MapPin, Store } from 'lucide-react';
import { ADMIN_WHATSAPP, STORE_INFO } from '../data/mockData';

function InstagramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.76a8.18 8.18 0 0 0 4.78 1.52V6.84a4.82 4.82 0 0 1-1.02-.15z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zM12.07 21.78h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.88-9.88 9.88zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.09 3.19 5.06 4.47.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer id="kontak" className="mt-auto bg-sreang-green pb-12 pt-16 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="mb-2.5 text-base font-semibold text-sreang-yellow">
              Hubungi Kami
            </p>
            <h2 className="mb-3 font-serif text-3xl italic text-white sm:text-4xl">
              {STORE_INFO.tagline}
            </h2>
            <p className="mb-7 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              Proses pemesanan praktis dengan sentuhan rangkaian yang manis dan
              berkesan. Sampaikan kebutuhan bunga Anda kepada tim Sreang Florist,
              dan biarkan kami menyiapkan kejutan terbaik untuk Anda.
            </p>

            <div className="flex flex-col gap-4">
              <a
                href={`https://wa.me/${ADMIN_WHATSAPP}`}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3.5"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sreang-yellow transition group-hover:scale-105">
                  <Headphones size={20} className="text-sreang-green" />
                </span>
                <div>
                  <div className="text-base font-semibold">Layanan Online</div>
                  <div className="text-sm text-white/80">
                    Melayani konsultasi online melalui WhatsApp ({STORE_INFO.whatsappDisplay})
                  </div>
                </div>
              </a>

              <div className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sreang-yellow">
                  <MapPin size={20} className="text-sreang-green" />
                </span>
                <div>
                  <div className="text-base font-semibold">Lokasi</div>
                  <div className="text-sm text-white/80">{STORE_INFO.address}</div>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sreang-yellow">
                  <Store size={20} className="text-sreang-green" />
                </span>
                <div>
                  <div className="text-base font-semibold">Jam Operasional</div>
                  <div className="text-sm text-white/80">{STORE_INFO.hours}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Social Media Links */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
            <p className="mb-4 text-sm font-semibold text-sreang-yellow">
              Ikuti & Hubungi Kami
            </p>
            <div className="flex flex-col gap-3">
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5 transition hover:bg-white/20"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sreang-yellow text-sreang-green transition group-hover:scale-105">
                  <InstagramIcon />
                </span>
                <div className="leading-tight">
                  <div className="text-xs text-white/75">Instagram</div>
                  <div className="text-sm font-semibold">{STORE_INFO.instagramHandle}</div>
                </div>
              </a>

              <a
                href={STORE_INFO.tiktokUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5 transition hover:bg-white/20"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sreang-yellow text-sreang-green transition group-hover:scale-105">
                  <TikTokIcon />
                </span>
                <div className="leading-tight">
                  <div className="text-xs text-white/75">TikTok</div>
                  <div className="text-sm font-semibold">{STORE_INFO.tiktokHandle}</div>
                </div>
              </a>

              <a
                href={`https://wa.me/${ADMIN_WHATSAPP}`}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5 transition hover:bg-white/20"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sreang-yellow text-sreang-green transition group-hover:scale-105">
                  <WhatsAppIcon />
                </span>
                <div className="leading-tight">
                  <div className="text-xs text-white/75">WhatsApp</div>
                  <div className="text-sm font-semibold">{STORE_INFO.whatsappDisplay}</div>
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-11 flex flex-wrap justify-between gap-3 border-t border-white/15 pt-5 text-xs text-white/70">
          <span>© 2026 Sreang Florist. Seluruh hak cipta dilindungi.</span>
          <span>Made with care in Pamekasan, Madura</span>
        </div>
      </div>
    </footer>
  );
}
