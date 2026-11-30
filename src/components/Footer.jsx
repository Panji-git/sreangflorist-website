import { Headphones, MapPin, Store } from 'lucide-react';
import { ADMIN_WHATSAPP, STORE_INFO } from '../data/mockData';

export default function Footer() {
  return (
    <footer id="kontak" className="mt-auto bg-sreang-green pb-12 pt-16 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="mb-2.5 text-base font-semibold text-sreang-yellow">
            Hubungi Kami
          </p>
          <h2 className="mb-3 font-serif text-3xl italic text-white sm:text-4xl">
            {STORE_INFO.tagline}
          </h2>
          <p className="mb-7 text-sm leading-relaxed text-white/85 sm:text-base">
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

        <div className="mt-11 flex flex-wrap justify-between gap-3 border-t border-white/15 pt-5 text-xs text-white/70">
          <span>© 2026 Sreang Florist. Seluruh hak cipta dilindungi.</span>
          <span>Made with care in Pamekasan, Madura</span>
        </div>
      </div>
    </footer>
  );
}
