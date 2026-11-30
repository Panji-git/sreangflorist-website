import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Clock,
  Mail,
  Check,
  ShoppingBag,
  MessageCircle,
  Calendar,
} from 'lucide-react';
import {
  ADMIN_WHATSAPP,
  BOUQUET_MODELS,
  WRAP_OPTIONS,
  SIZE_OPTIONS,
  formatRupiah,
  formatDateIndo,
} from '../data/mockData';
import { useApp } from '../context/useApp';
import BouquetIllustration from '../components/BouquetIllustration';

export default function CatalogPage() {
  const { addOrder, user } = useApp();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('buket'); // 'buket' | 'kustom'
  const [selectedModelId, setSelectedModelId] = useState(BOUQUET_MODELS[0].id);
  const [selectedWrapId, setSelectedWrapId] = useState(WRAP_OPTIONS[0].id);
  const [pricingMode, setPricingMode] = useState('standard'); // 'standard' | 'budget'
  const [selectedSizeId, setSelectedSizeId] = useState('M');
  const [customBudget, setCustomBudget] = useState('50000');
  const [pickupDate, setPickupDate] = useState('2026-12-05');
  const [pickupTime, setPickupTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [lastCreatedOrder, setLastCreatedOrder] = useState(null);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.replace('#', ''));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
  }, [location.hash]);

  const selectedModel = useMemo(
    () => BOUQUET_MODELS.find((m) => m.id === selectedModelId) || BOUQUET_MODELS[0],
    [selectedModelId]
  );

  const selectedWrap = useMemo(
    () => WRAP_OPTIONS.find((w) => w.id === selectedWrapId) || WRAP_OPTIONS[0],
    [selectedWrapId]
  );

  const selectedSize = useMemo(
    () => SIZE_OPTIONS.find((s) => s.id === selectedSizeId) || SIZE_OPTIONS[1],
    [selectedSizeId]
  );

  const parsedBudget = Number(customBudget) || 0;

  const totalPrice = useMemo(() => {
    if (pricingMode === 'budget') {
      return parsedBudget;
    }
    return selectedModel.basePrice + selectedWrap.priceDelta + selectedSize.priceDelta;
  }, [pricingMode, parsedBudget, selectedModel, selectedWrap, selectedSize]);

  const handleSelectModelFromGrid = (modelId) => {
    setSelectedModelId(modelId);
    setActiveTab('kustom');
    const customSection = document.getElementById('katalog-form');
    if (customSection) {
      customSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const buildWhatsAppLink = (order) => {
    const pricingText =
      order.pricingMode === 'budget'
        ? `Custom Budget (${formatRupiah(order.customBudget)} All-in)`
        : `Ukuran Standar (${order.sizeLabel})`;

    const message = [
      `Halo Admin Sreang Florist! Saya ingin memesan buket bunga:`,
      ``,
      `*No. Pesanan:* ${order.id}`,
      `*Pemesan:* ${order.customerName}`,
      `*Model Buket:* ${order.modelName}`,
      `*Jenis Wrap:* ${order.wrapName}`,
      `*Pilihan Harga:* ${pricingText}`,
      `*Waktu Pengambilan:* ${formatDateIndo(order.pickupDate)} pukul ${order.pickupTime} WIB`,
      `*Total Estimasi:* ${formatRupiah(order.totalPrice)}`,
      `*Catatan:* ${order.notes?.trim() ? order.notes.trim() : '-'}`,
      ``,
      `Mohon konfirmasinya ya, terima kasih!`,
    ].join('\n');

    return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!pickupDate || !pickupTime) {
      setFormError('Mohon tentukan tanggal dan jam pengambilan.');
      return;
    }

    if (pricingMode === 'budget' && parsedBudget < 30000) {
      setFormError('Nominal Sesuaikan Budget minimal Rp 30.000.');
      return;
    }

    const newOrder = addOrder({
      customerName: user?.username || 'Pelanggan Sreang',
      customerPhone: user?.phone || '081234567890',
      modelId: selectedModel.id,
      modelName: selectedModel.name,
      wrapId: selectedWrap.id,
      wrapName: selectedWrap.name,
      pricingMode,
      sizeId: pricingMode === 'standard' ? selectedSize.id : null,
      sizeLabel: pricingMode === 'standard' ? `Size ${selectedSize.label}` : 'Custom Budget',
      customBudget: pricingMode === 'budget' ? parsedBudget : null,
      totalPrice,
      pickupDate,
      pickupTime,
      notes,
    });

    const waUrl = buildWhatsAppLink(newOrder);
    setLastCreatedOrder({ order: newOrder, waUrl });
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section
        id="beranda"
        className="relative overflow-hidden px-5 pb-24 pt-20 text-center"
        style={{
          background:
            'linear-gradient(180deg, #F6F4EC 0%, #F8E5EC 55%, #EAD8E0 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 82%, rgba(225, 91, 126, 0.22) 0%, transparent 32%), radial-gradient(circle at 82% 76%, rgba(110, 201, 172, 0.25) 0%, transparent 34%), radial-gradient(circle at 50% 92%, rgba(248, 201, 20, 0.16) 0%, transparent 38%)',
          }}
        />

        <div className="relative mx-auto max-w-3xl">
          <h1 className="mb-4 font-serif text-3xl font-normal leading-tight text-sreang-ink sm:text-5xl">
            Sampaikan <em className="text-sreang-green">Rasa</em> Terdalam Lewat{' '}
            <em className="text-sreang-green">Rangkaian</em> Bunga Terbaik
          </h1>
          <p className="mx-auto mb-7 max-w-2xl text-sm leading-relaxed text-[#34403A] sm:text-base">
            Kami percaya setiap bunga memiliki bahasanya sendiri. Dirangkai khusus
            dengan sentuhan artistik untuk mewakili ucapan, cinta, dan perhatian
            tulusmu kepada orang-orang tersayang.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="#katalog"
              className="inline-flex items-center gap-2 rounded-full bg-sreang-green px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-sreang-green-dark"
            >
              <ShoppingBag size={17} />
              Lihat Katalog & Pesan
            </a>
            <button
              type="button"
              onClick={() => {
                setActiveTab('kustom');
                document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-sreang-green px-6 py-3 text-sm font-semibold text-sreang-green transition hover:bg-sreang-green hover:text-white"
            >
              Rangkai Custom Buket
            </button>
          </div>
        </div>
      </section>

      {/* KATALOG & PEMESANAN */}
      <section id="katalog" className="bg-sreang-cream py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <h2 className="mb-2.5 font-serif text-3xl tracking-wider text-sreang-green sm:text-4xl">
              KATALOG
            </h2>
            <div className="mx-auto mb-5 h-px w-56 bg-sreang-green/35" />

            <div className="inline-flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('buket')}
                className={`min-w-40 cursor-pointer rounded-full border-2 px-6 py-2.5 text-sm font-semibold transition ${
                  activeTab === 'buket'
                    ? 'border-sreang-green bg-sreang-green text-white shadow-sm'
                    : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                }`}
              >
                Buket Bunga
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('kustom')}
                className={`min-w-40 cursor-pointer rounded-full border-2 px-6 py-2.5 text-sm font-semibold transition ${
                  activeTab === 'kustom'
                    ? 'border-sreang-green bg-sreang-green text-white shadow-sm'
                    : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                }`}
              >
                Kustom Buket
              </button>
            </div>
          </div>

          {/* TAB 1: KATALOG MODEL BUKET */}
          {activeTab === 'buket' && (
            <div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {BOUQUET_MODELS.map((model) => {
                  const isSelected = model.id === selectedModelId;
                  return (
                    <div
                      key={model.id}
                      onClick={() => handleSelectModelFromGrid(model.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          handleSelectModelFromGrid(model.id);
                        }
                      }}
                      className={`flex cursor-pointer flex-col items-center rounded-2xl bg-white p-5 text-center transition hover:-translate-y-0.5 hover:shadow-md ${
                        isSelected
                          ? 'border-2 border-sreang-green shadow-md'
                          : 'border border-sreang-yellow shadow-sm'
                      }`}
                    >
                      <div className="relative mb-3.5 grid h-36 w-full place-items-center rounded-xl bg-sreang-cream">
                        <BouquetIllustration
                          petalColor={model.petalColor}
                          accentColor={model.accentColor}
                          size={120}
                        />
                        {model.popular && (
                          <span className="absolute right-2.5 top-2.5 rounded-full bg-sreang-yellow px-2.5 py-0.5 text-[11px] font-bold text-sreang-ink">
                            Favorit
                          </span>
                        )}
                      </div>

                      <h3 className="mb-1 font-serif text-lg text-sreang-green">
                        {model.name}
                      </h3>
                      <p className="mb-3 flex-1 text-xs leading-relaxed text-sreang-muted">
                        {model.description}
                      </p>
                      <div className="flex w-full items-center justify-between border-t border-dashed border-slate-200 pt-2.5 text-sm">
                        <span className="text-sreang-muted">Mulai dari</span>
                        <strong className="text-base text-sreang-green">
                          {formatRupiah(model.basePrice)}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setActiveTab('kustom')}
                  className="min-w-72 cursor-pointer rounded-full bg-sreang-green px-8 py-3.5 text-base font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-sreang-green-dark"
                >
                  Pesan & Kustomisasi Buket
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: FORM KUSTOMISASI & PEMESANAN */}
          {activeTab === 'kustom' && (
            <form
              id="katalog-form"
              onSubmit={handleOrderSubmit}
              className="mx-auto flex max-w-4xl flex-col gap-8"
            >
              {/* 1. Pilih Model */}
              <div>
                <h3 className="mb-3.5 text-base font-bold text-sreang-green">
                  1. Pilih Model Buket
                </h3>
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
                  {BOUQUET_MODELS.map((model) => {
                    const active = model.id === selectedModelId;
                    return (
                      <button
                        type="button"
                        key={model.id}
                        onClick={() => setSelectedModelId(model.id)}
                        className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl px-3 py-4 text-center transition hover:-translate-y-0.5 ${
                          active
                            ? 'border-2 border-sreang-green bg-sreang-mint-soft shadow-md'
                            : 'border border-sreang-yellow bg-white hover:shadow-sm'
                        }`}
                      >
                        <BouquetIllustration
                          petalColor={model.petalColor}
                          accentColor={model.accentColor}
                          wrapColor={selectedWrap.swatch}
                          size={82}
                        />
                        <span className="text-xs font-semibold text-sreang-ink">
                          {model.name}
                        </span>
                        <span className="text-xs font-bold text-sreang-green">
                          {formatRupiah(model.basePrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Pilih Wrap */}
              <div>
                <h3 className="mb-3.5 text-base font-bold text-sreang-green">
                  2. Pilih Jenis Wrap
                </h3>
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  {WRAP_OPTIONS.map((wrap) => {
                    const active = wrap.id === selectedWrapId;
                    return (
                      <button
                        type="button"
                        key={wrap.id}
                        onClick={() => setSelectedWrapId(wrap.id)}
                        className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl px-3 py-4 text-center transition hover:-translate-y-0.5 ${
                          active
                            ? 'border-2 border-sreang-green bg-sreang-mint-soft shadow-md'
                            : 'border border-sreang-yellow bg-white hover:shadow-sm'
                        }`}
                      >
                        <span
                          className="grid h-14 w-14 place-items-center rounded-xl border-2"
                          style={{
                            backgroundColor: wrap.swatch,
                            borderColor: wrap.border,
                          }}
                        >
                          {active && <Check size={20} className="text-sreang-green" />}
                        </span>
                        <span className="text-sm font-semibold text-sreang-ink">
                          {wrap.name}
                        </span>
                        <span className="text-xs text-sreang-muted">{wrap.note}</span>
                        <span className="text-xs font-bold text-sreang-green">
                          + {formatRupiah(wrap.priceDelta)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Pilih Mode Harga */}
              <div>
                <h3 className="mb-3.5 text-base font-bold text-sreang-green">
                  3. Pilih Ukuran atau Sesuaikan Budget
                </h3>

                <div className="mb-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPricingMode('standard')}
                    className={`cursor-pointer rounded-full border-2 px-5 py-2 text-sm font-semibold transition ${
                      pricingMode === 'standard'
                        ? 'border-sreang-green bg-sreang-green text-white'
                        : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                    }`}
                  >
                    Ukuran Standar (S / M / L / XL)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingMode('budget')}
                    className={`cursor-pointer rounded-full border-2 px-5 py-2 text-sm font-semibold transition ${
                      pricingMode === 'budget'
                        ? 'border-sreang-green bg-sreang-green text-white'
                        : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                    }`}
                  >
                    Sesuaikan Budget (Min. Rp 30.000)
                  </button>
                </div>

                {pricingMode === 'standard' ? (
                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                    {SIZE_OPTIONS.map((size) => {
                      const active = size.id === selectedSizeId;
                      return (
                        <button
                          type="button"
                          key={size.id}
                          onClick={() => setSelectedSizeId(size.id)}
                          className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl px-3 py-4 text-center transition hover:-translate-y-0.5 ${
                            active
                              ? 'border-2 border-sreang-green bg-sreang-mint-soft shadow-md'
                              : 'border border-sreang-yellow bg-white hover:shadow-sm'
                          }`}
                        >
                          <span
                            className={`grid h-12 w-12 place-items-center rounded-full text-lg font-bold ${
                              active
                                ? 'bg-sreang-green text-white'
                                : 'bg-sreang-yellow-soft text-sreang-green'
                            }`}
                          >
                            {size.label}
                          </span>
                          <span className="text-sm font-semibold text-sreang-ink">
                            Size {size.label}
                          </span>
                          <span className="text-xs text-sreang-muted">{size.detail}</span>
                          <span className="text-xs font-bold text-sreang-green">
                            {size.priceDelta === 0
                              ? 'Harga Dasar'
                              : `+ ${formatRupiah(size.priceDelta)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="max-w-md rounded-2xl border border-sreang-yellow bg-white p-5">
                    <label
                      htmlFor="custom-budget-input"
                      className="mb-2 block text-xs font-semibold text-sreang-ink"
                    >
                      Masukkan Nominal Budget All-In (Minimal Rp 30.000)
                    </label>
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-sreang-green">Rp</span>
                      <input
                        id="custom-budget-input"
                        type="number"
                        min={30000}
                        step={5000}
                        className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none focus:ring-2 focus:ring-sreang-green/20"
                        value={customBudget}
                        onChange={(e) => setCustomBudget(e.target.value)}
                      />
                    </div>
                    <p className="mt-2 text-xs text-sreang-muted">
                      Tim florist kami akan menyesuaikan komposisi tangkai & wrap agar
                      optimal sesuai budget Anda ({formatRupiah(parsedBudget)}).
                    </p>
                  </div>
                )}
              </div>

              {/* 4. Waktu Pengambilan & Catatan */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-sreang-yellow bg-white p-5">
                  <h3 className="mb-3.5 flex items-center gap-2 text-base font-bold text-sreang-green">
                    <Calendar size={18} />
                    4. Tentukan Waktu Ambil
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="pickup-date"
                        className="mb-1.5 block text-xs font-semibold text-sreang-ink"
                      >
                        Tanggal
                      </label>
                      <input
                        id="pickup-date"
                        type="date"
                        className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none focus:ring-2 focus:ring-sreang-green/20"
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="pickup-time"
                        className="mb-1.5 block text-xs font-semibold text-sreang-ink"
                      >
                        Jam (WIB)
                      </label>
                      <input
                        id="pickup-time"
                        type="time"
                        className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none focus:ring-2 focus:ring-sreang-green/20"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-sreang-yellow bg-white p-5">
                  <h3 className="mb-3.5 text-base font-bold text-sreang-green">
                    5. Catatan Tambahan (Opsional)
                  </h3>
                  <textarea
                    rows={3}
                    className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none focus:ring-2 focus:ring-sreang-green/20"
                    placeholder="Contoh: Isi kartu ucapan, request warna pita, atau nuansa bunga..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>

              {/* Error Message */}
              {formError && (
                <div className="rounded-xl bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-800">
                  {formError}
                </div>
              )}

              {/* Ringkasan & Tombol Pesan Sekarang */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-sreang-green px-6 py-5 text-white shadow-lg">
                <div>
                  <div className="text-xs text-white/80">
                    Ringkasan: {selectedModel.name} • {selectedWrap.name} •{' '}
                    {pricingMode === 'standard'
                      ? `Size ${selectedSize.label}`
                      : 'Custom Budget'}
                  </div>
                  <div className="text-2xl font-bold text-sreang-yellow">
                    Total: {formatRupiah(totalPrice)}
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-sreang-yellow px-7 py-3.5 text-base font-semibold text-sreang-ink transition hover:-translate-y-0.5 hover:brightness-95"
                >
                  <MessageCircle size={18} />
                  Pesan Sekarang
                </button>
              </div>

              {/* Konfirmasi Setelah Pesan */}
              {lastCreatedOrder && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sreang-mint bg-sreang-mint-soft px-5 py-4">
                  <div>
                    <strong className="text-sm text-sreang-green">
                      Pesanan {lastCreatedOrder.order.id} tersimpan di Keranjang!
                    </strong>
                    <p className="mt-0.5 text-xs text-sreang-muted">
                      WhatsApp Admin telah dibuka. Anda juga dapat memantau status pesanan di halaman Keranjang.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <Link
                      to="/keranjang"
                      className="rounded-full bg-sreang-green px-5 py-2 text-xs font-semibold text-white transition hover:bg-sreang-green-dark"
                    >
                      Lihat Keranjang
                    </Link>
                    <a
                      href={lastCreatedOrder.waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-sreang-green px-5 py-2 text-xs font-semibold text-sreang-green transition hover:bg-sreang-green hover:text-white"
                    >
                      Buka Ulang WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </form>
          )}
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
