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
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '84px 20px 92px',
          textAlign: 'center',
          background:
            'linear-gradient(180deg, #F6F4EC 0%, #F8E5EC 55%, #EAD8E0 100%)',
        }}
      >
        {/* Decorative Floral Backdrop */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(circle at 18% 82%, rgba(225, 91, 126, 0.22) 0%, transparent 32%), radial-gradient(circle at 82% 76%, rgba(110, 201, 172, 0.25) 0%, transparent 34%), radial-gradient(circle at 50% 92%, rgba(248, 201, 20, 0.16) 0%, transparent 38%)',
            pointerEvents: 'none',
          }}
        />

        <div className="container" style={{ position: 'relative', maxWidth: '820px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(1.95rem, 4.2vw, 3.05rem)',
              lineHeight: 1.24,
              color: 'var(--ink)',
              margin: '0 0 18px',
              fontWeight: 400,
            }}
          >
            Sampaikan <em style={{ color: 'var(--green-primary)' }}>Rasa</em> Terdalam Lewat{' '}
            <em style={{ color: 'var(--green-primary)' }}>Rangkaian</em> Bunga Terbaik
          </h1>
          <p
            style={{
              fontSize: 'clamp(0.95rem, 1.8vw, 1.08rem)',
              color: '#34403A',
              maxWidth: '660px',
              margin: '0 auto 28px',
              lineHeight: 1.65,
            }}
          >
            Kami percaya setiap bunga memiliki bahasanya sendiri. Dirangkai khusus
            dengan sentuhan artistik untuk mewakili ucapan, cinta, dan perhatian
            tulusmu kepada orang-orang tersayang.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#katalog" className="btn btn-primary">
              <ShoppingBag size={17} />
              Lihat Katalog & Pesan
            </a>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setActiveTab('kustom');
                document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Rangkai Custom Buket
            </button>
          </div>
        </div>
      </section>

      {/* KATALOG & PEMESANAN */}
      <section id="katalog" style={{ padding: '72px 0 64px', backgroundColor: 'var(--cream-bg)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '34px' }}>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.65rem, 3vw, 2.2rem)',
                color: 'var(--green-primary)',
                letterSpacing: '0.06em',
                margin: '0 0 10px',
              }}
            >
              KATALOG
            </h2>
            <div
              style={{
                width: '220px',
                height: '1.5px',
                backgroundColor: 'rgba(21, 95, 73, 0.35)',
                margin: '0 auto 22px',
              }}
            />

            {/* Tab Switcher */}
            <div style={{ display: 'inline-flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setActiveTab('buket')}
                className={`btn ${activeTab === 'buket' ? 'btn-primary' : 'btn-outline'}`}
                style={{ minWidth: '155px' }}
              >
                Buket Bunga
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('kustom')}
                className={`btn ${activeTab === 'kustom' ? 'btn-primary' : 'btn-outline'}`}
                style={{ minWidth: '155px' }}
              >
                Kustom Buket
              </button>
            </div>
          </div>

          {/* TAB 1: KATALOG MODEL BUKET */}
          {activeTab === 'buket' && (
            <div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                  gap: '22px',
                }}
              >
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
                      style={{
                        backgroundColor: 'var(--white)',
                        borderRadius: '18px',
                        border: isSelected
                          ? '2px solid var(--green-primary)'
                          : '1.5px solid var(--yellow-accent)',
                        padding: '20px 18px',
                        cursor: 'pointer',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        boxShadow: isSelected ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '148px',
                          borderRadius: '14px',
                          backgroundColor: 'var(--cream-bg)',
                          display: 'grid',
                          placeItems: 'center',
                          marginBottom: '14px',
                          position: 'relative',
                        }}
                      >
                        <BouquetIllustration
                          petalColor={model.petalColor}
                          accentColor={model.accentColor}
                          size={120}
                        />
                        {model.popular && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '10px',
                              right: '10px',
                              backgroundColor: 'var(--yellow-accent)',
                              color: 'var(--ink)',
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              padding: '3px 9px',
                              borderRadius: '9999px',
                            }}
                          >
                            Favorit
                          </span>
                        )}
                      </div>

                      <h3
                        style={{
                          margin: '0 0 4px',
                          fontSize: '1.05rem',
                          color: 'var(--green-primary)',
                        }}
                      >
                        {model.name}
                      </h3>
                      <p
                        style={{
                          margin: '0 0 12px',
                          fontSize: '0.8rem',
                          color: 'var(--ink-muted)',
                          lineHeight: 1.5,
                          flexGrow: 1,
                        }}
                      >
                        {model.description}
                      </p>
                      <div
                        style={{
                          width: '100%',
                          paddingTop: '10px',
                          borderTop: '1px dashed #E2E8E5',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.84rem',
                        }}
                      >
                        <span style={{ color: 'var(--ink-muted)' }}>Mulai dari</span>
                        <strong style={{ color: 'var(--green-primary)', fontSize: '0.96rem' }}>
                          {formatRupiah(model.basePrice)}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ textAlign: 'center', marginTop: '34px' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ minWidth: '280px', padding: '14px 32px', fontSize: '1rem' }}
                  onClick={() => setActiveTab('kustom')}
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
              style={{
                maxWidth: '960px',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '32px',
              }}
            >
              {/* 1. Pilih Model */}
              <div>
                <h3 className="step-title">1. Pilih Model Buket</h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                    gap: '14px',
                  }}
                >
                  {BOUQUET_MODELS.map((model) => {
                    const active = model.id === selectedModelId;
                    return (
                      <button
                        type="button"
                        key={model.id}
                        onClick={() => setSelectedModelId(model.id)}
                        className={`option-card ${active ? 'active' : ''}`}
                      >
                        <BouquetIllustration
                          petalColor={model.petalColor}
                          accentColor={model.accentColor}
                          wrapColor={selectedWrap.swatch}
                          size={86}
                        />
                        <span className="option-name">{model.name}</span>
                        <span className="option-price">
                          {formatRupiah(model.basePrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Pilih Wrap */}
              <div>
                <h3 className="step-title">2. Pilih Jenis Wrap</h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '14px',
                  }}
                >
                  {WRAP_OPTIONS.map((wrap) => {
                    const active = wrap.id === selectedWrapId;
                    return (
                      <button
                        type="button"
                        key={wrap.id}
                        onClick={() => setSelectedWrapId(wrap.id)}
                        className={`option-card ${active ? 'active' : ''}`}
                      >
                        <span
                          style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '14px',
                            backgroundColor: wrap.swatch,
                            border: `2px solid ${wrap.border}`,
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          {active && <Check size={20} color="#155F49" />}
                        </span>
                        <span className="option-name">{wrap.name}</span>
                        <span className="option-note">{wrap.note}</span>
                        <span className="option-price">
                          + {formatRupiah(wrap.priceDelta)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Pilih Mode Harga: Ukuran Standar vs Sesuaikan Budget */}
              <div>
                <h3 className="step-title">3. Pilih Ukuran atau Sesuaikan Budget</h3>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    flexWrap: 'wrap',
                    marginBottom: '16px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setPricingMode('standard')}
                    className={`btn ${pricingMode === 'standard' ? 'btn-primary' : 'btn-outline'}`}
                  >
                    Ukuran Standar (S / M / L / XL)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingMode('budget')}
                    className={`btn ${pricingMode === 'budget' ? 'btn-primary' : 'btn-outline'}`}
                  >
                    Sesuaikan Budget (Min. Rp 30.000)
                  </button>
                </div>

                {pricingMode === 'standard' ? (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                      gap: '14px',
                    }}
                  >
                    {SIZE_OPTIONS.map((size) => {
                      const active = size.id === selectedSizeId;
                      return (
                        <button
                          type="button"
                          key={size.id}
                          onClick={() => setSelectedSizeId(size.id)}
                          className={`option-card ${active ? 'active' : ''}`}
                        >
                          <span
                            style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '50%',
                              backgroundColor: active
                                ? 'var(--green-primary)'
                                : 'var(--yellow-soft)',
                              color: active ? 'var(--white)' : 'var(--green-primary)',
                              display: 'grid',
                              placeItems: 'center',
                              fontWeight: 700,
                              fontSize: '1.1rem',
                            }}
                          >
                            {size.label}
                          </span>
                          <span className="option-name">Size {size.label}</span>
                          <span className="option-note">{size.detail}</span>
                          <span className="option-price">
                            {size.priceDelta === 0
                              ? 'Harga Dasar'
                              : `+ ${formatRupiah(size.priceDelta)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    style={{
                      backgroundColor: 'var(--white)',
                      border: '1.5px solid var(--yellow-accent)',
                      borderRadius: '16px',
                      padding: '20px',
                      maxWidth: '460px',
                    }}
                  >
                    <label className="form-label" htmlFor="custom-budget-input">
                      Masukkan Nominal Budget All-In (Minimal Rp 30.000)
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--green-primary)' }}>Rp</span>
                      <input
                        id="custom-budget-input"
                        type="number"
                        min={30000}
                        step={5000}
                        className="form-input"
                        value={customBudget}
                        onChange={(e) => setCustomBudget(e.target.value)}
                      />
                    </div>
                    <p
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--ink-muted)',
                        margin: '8px 0 0',
                      }}
                    >
                      Tim florist kami akan menyesuaikan komposisi tangkai & wrap agar optimal
                      sesuai budget Anda ({formatRupiah(parsedBudget)}).
                    </p>
                  </div>
                )}
              </div>

              {/* 4. Waktu Pengambilan & Catatan */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '20px',
                }}
              >
                <div
                  style={{
                    backgroundColor: 'var(--white)',
                    border: '1.5px solid var(--yellow-accent)',
                    borderRadius: '16px',
                    padding: '20px',
                  }}
                >
                  <h3 className="step-title" style={{ marginBottom: '14px' }}>
                    <Calendar size={18} style={{ verticalAlign: 'text-bottom', marginRight: '6px' }} />
                    4. Tentukan Waktu Ambil
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label className="form-label" htmlFor="pickup-date">
                        Tanggal
                      </label>
                      <input
                        id="pickup-date"
                        type="date"
                        className="form-input"
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="pickup-time">
                        Jam (WIB)
                      </label>
                      <input
                        id="pickup-time"
                        type="time"
                        className="form-input"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--white)',
                    border: '1.5px solid var(--yellow-accent)',
                    borderRadius: '16px',
                    padding: '20px',
                  }}
                >
                  <h3 className="step-title" style={{ marginBottom: '14px' }}>
                    5. Catatan Tambahan (Opsional)
                  </h3>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    placeholder="Contoh: Isi kartu ucapan, request warna pita, atau nuansa bunga..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>

              {/* Error Message */}
              {formError && (
                <div
                  style={{
                    backgroundColor: '#FEE2E2',
                    color: '#991B1B',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                  }}
                >
                  {formError}
                </div>
              )}

              {/* Ringkasan & Tombol Pesan Sekarang */}
              <div
                style={{
                  backgroundColor: 'var(--green-primary)',
                  color: 'var(--white)',
                  borderRadius: '20px',
                  padding: '22px 26px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.82)' }}>
                    Ringkasan: {selectedModel.name} • {selectedWrap.name} •{' '}
                    {pricingMode === 'standard'
                      ? `Size ${selectedSize.label}`
                      : 'Custom Budget'}
                  </div>
                  <div style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--yellow-accent)' }}>
                    Total: {formatRupiah(totalPrice)}
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-yellow"
                  style={{ padding: '13px 30px', fontSize: '0.98rem' }}
                >
                  <MessageCircle size={18} />
                  Pesan Sekarang
                </button>
              </div>

              {/* Konfirmasi Setelah Pesan */}
              {lastCreatedOrder && (
                <div
                  style={{
                    backgroundColor: 'var(--mint-soft)',
                    border: '1.5px solid var(--mint-card)',
                    borderRadius: '16px',
                    padding: '18px 22px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--green-primary)' }}>
                      Pesanan {lastCreatedOrder.order.id} tersimpan di Keranjang!
                    </strong>
                    <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                      WhatsApp Admin telah dibuka. Anda juga dapat memantau status pesanan di halaman Keranjang.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <Link to="/keranjang" className="btn btn-primary">
                      Lihat Keranjang
                    </Link>
                    <a
                      href={lastCreatedOrder.waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline"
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
      <section id="keunggulan" style={{ padding: '72px 0 84px', backgroundColor: '#FFFFFF' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 40px' }}>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
                margin: '0 0 8px',
                color: 'var(--ink)',
              }}
            >
              Keunggulan <em>Sreang</em>
            </h2>
            <p
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: 'var(--green-primary)',
                margin: '0 0 12px',
              }}
            >
              KUALITAS SERTA PELAYANAN TERBAIK
            </p>
            <p style={{ fontSize: '0.96rem', color: 'var(--ink-muted)', margin: 0 }}>
              Kami percaya setiap rangkaian bunga adalah wujud perhatian yang tulus
              untuk orang tersayang. Karena itu, Sreang Florist selalu menghadirkan
              bunga pilihan terbaik, kesiapan layanan setiap hari, serta detail
              sentuhan akhir yang penuh makna.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '22px',
            }}
          >
            {[
              {
                icon: <Sparkles size={28} color="#155F49" />,
                title: 'Bunga 100% Segar',
                desc: 'Setiap tangkai bunga dipilih langsung dari kebun dan pemasok terpercaya untuk menjamin kesegaran maksimal serta daya tahan lebih lama.',
              },
              {
                icon: <Clock size={28} color="#155F49" />,
                title: 'Ready Setiap Hari',
                desc: 'Stok bunga pilihan dan beragam model rangkaian selalu tersedia setiap hari untuk kebutuhan mendadak maupun terencana.',
              },
              {
                icon: <Mail size={28} color="#155F49" />,
                title: 'Gratis Kartu Ucapan',
                desc: 'Lengkapi hadiah spesial Anda dengan kartu ucapan eksklusif tanpa biaya tambahan. Tuliskan pesan personal Anda pada kolom catatan.',
              },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  backgroundColor: 'var(--mint-card)',
                  borderRadius: '18px',
                  padding: '32px 24px',
                  textAlign: 'center',
                  color: '#103B2E',
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--white)',
                    display: 'grid',
                    placeItems: 'center',
                    margin: '0 auto 16px',
                  }}
                >
                  {item.icon}
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '1.12rem',
                    fontWeight: 700,
                    margin: '0 0 10px',
                    color: '#0D3428',
                  }}
                >
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.86rem', lineHeight: 1.6, margin: 0 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .step-title {
          font-family: var(--font-sans);
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--green-primary);
          margin: 0 0 14px;
        }
        .option-card {
          background-color: var(--white);
          border: 1.5px solid var(--yellow-accent);
          border-radius: 16px;
          padding: 16px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          transition: all 0.18s ease;
          text-align: center;
        }
        .option-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-sm);
        }
        .option-card.active {
          border: 2px solid var(--green-primary);
          background-color: var(--mint-soft);
          box-shadow: var(--shadow-md);
        }
        .option-name {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--ink);
        }
        .option-note {
          font-size: 0.74rem;
          color: var(--ink-muted);
          line-height: 1.35;
        }
        .option-price {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--green-primary);
        }
      `}</style>
    </div>
  );
}
