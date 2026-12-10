import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, Clock, Mail, ShoppingBag } from 'lucide-react';
import heroBg from '../assets/refrence/background2.jpg';

export default function HomePage() {
  const location = useLocation();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return undefined;

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(Math.min(window.scrollY, 600));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.replace('#', ''));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
  }, [location.hash]);

  return (
    <div>
      {/* HERO SECTION */}
      <section
        id="beranda"
        className="relative overflow-hidden px-5 pb-32 pt-24 text-center sm:pb-36 sm:pt-28"
      >
        <img
          src={heroBg}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{
            transform: `translate3d(0, ${scrollY * 0.35}px, 0) scale(1.1)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sreang-cream/92 via-sreang-cream/75 to-sreang-cream/40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-sreang-cream via-sreang-cream/70 to-transparent"
        />

        <div
          className="relative mx-auto max-w-3xl will-change-transform"
          style={{
            transform: `translate3d(0, ${scrollY * 0.14}px, 0)`,
            opacity: Math.max(0.15, 1 - scrollY / 480),
          }}
        >
          <h1 className="mb-4 font-serif text-3xl font-normal leading-tight text-sreang-ink sm:text-5xl">
            Sampaikan <em className="text-sreang-green">Rasa</em> Terdalam Lewat{' '}
            <em className="text-sreang-green">Rangkaian</em> Bunga Terbaik
          </h1>
          <p className="mx-auto mb-7 max-w-2xl text-sm leading-relaxed text-[#2B3932] [[data-theme=dark]_&]:text-sreang-ink sm:text-base">
            Kami percaya setiap bunga memiliki bahasanya sendiri. Dirangkai khusus
            dengan sentuhan artistik untuk mewakili ucapan, cinta, dan perhatian
            tulusmu kepada orang-orang tersayang.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 rounded-full bg-sreang-green px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-sreang-green-dark"
            >
              <ShoppingBag size={17} />
              Lihat Katalog & Pesan
            </Link>
            <Link
              to="/katalog?tab=kustom"
              className="inline-flex items-center gap-2 rounded-full border-2 border-sreang-green bg-white/80 px-6 py-3 text-sm font-semibold text-sreang-green backdrop-blur-xs transition hover:bg-sreang-green hover:text-white [[data-theme=dark]_&]:bg-[#182b23]/85"
            >
              Rangkai Custom Buket
            </Link>
          </div>
        </div>
      </section>

      {/* KEUNGGULAN SREANG */}
      <section id="keunggulan" className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="mb-2 font-serif text-3xl text-sreang-ink sm:text-4xl">
              Keunggulan <em>Sreang</em>
            </h2>
            <p className="mb-3 text-xs font-bold tracking-widest text-sreang-green">
              KUALITAS SERTA PELAYANAN TERBAIK
            </p>
            <p className="text-sm leading-relaxed text-sreang-muted sm:text-base">
              Kami percaya setiap rangkaian bunga adalah wujud perhatian yang tulus
              untuk orang tersayang. Karena itu, Sreang Florist selalu menghadirkan
              bunga pilihan terbaik, kesiapan layanan setiap hari, serta detail
              sentuhan akhir yang penuh makna.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: <Sparkles size={28} className="text-sreang-green" />,
                title: 'Bunga 100% Segar',
                desc: 'Setiap tangkai bunga dipilih langsung dari kebun dan pemasok terpercaya untuk menjamin kesegaran maksimal serta daya tahan lebih lama.',
              },
              {
                icon: <Clock size={28} className="text-sreang-green" />,
                title: 'Ready Setiap Hari',
                desc: 'Stok bunga pilihan dan beragam model rangkaian selalu tersedia setiap hari untuk kebutuhan mendadak maupun terencana.',
              },
              {
                icon: <Mail size={28} className="text-sreang-green" />,
                title: 'Gratis Kartu Ucapan',
                desc: 'Lengkapi hadiah spesial Anda dengan kartu ucapan eksklusif tanpa biaya tambahan. Tuliskan pesan personal Anda pada kolom catatan.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-sreang-mint px-6 py-8 text-center text-[#103B2E]"
              >
                <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-white">
                  {item.icon}
                </div>
                <h3 className="mb-2.5 text-lg font-bold text-[#0D3428]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
