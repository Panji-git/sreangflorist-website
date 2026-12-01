import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, MessageCircle, Calendar, Minus, Plus } from 'lucide-react';
import {
  SIZE_OPTIONS,
  formatRupiah,
  formatDateIndo,
} from '../data/mockData';
import { useApp } from '../context/useApp';
import BouquetIllustration from '../components/BouquetIllustration';
import RupiahInput from '../components/RupiahInput';

export default function CatalogPage() {
  const { addOrder, user, models, wraps, flowers, promos, storeSettings } =
    useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const availableModels = useMemo(
    () => models.filter((m) => m.isAvailable !== false),
    [models]
  );
  const availableWraps = useMemo(
    () => wraps.filter((w) => w.isAvailable !== false),
    [wraps]
  );

  const activeTab = searchParams.get('tab') === 'kustom' ? 'kustom' : 'buket';
  const setActiveTab = (tab) => {
    setSearchParams(tab === 'kustom' ? { tab: 'kustom' } : {}, { replace: true });
  };

  const [selectedModelId, setSelectedModelId] = useState(
    availableModels[0]?.id || 'cone-style'
  );
  const [selectedWrapId, setSelectedWrapId] = useState(
    availableWraps[0]?.id || 'cellophane-transparan'
  );
  const [selectedFlowers, setSelectedFlowers] = useState({});
  const [pricingMode, setPricingMode] = useState('standard'); // 'standard' | 'budget'
  const [selectedSizeId, setSelectedSizeId] = useState('M');
  const [customBudget, setCustomBudget] = useState(50000);
  const [pickupDate, setPickupDate] = useState('2026-12-05');
  const [pickupTime, setPickupTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState(null);
  const [formError, setFormError] = useState('');
  const [lastCreatedOrder, setLastCreatedOrder] = useState(null);

  const selectedModel = useMemo(
    () =>
      availableModels.find((m) => m.id === selectedModelId) ||
      availableModels[0] ||
      models[0],
    [availableModels, models, selectedModelId]
  );

  const selectedWrap = useMemo(
    () =>
      availableWraps.find((w) => w.id === selectedWrapId) ||
      availableWraps[0] ||
      wraps[0],
    [availableWraps, wraps, selectedWrapId]
  );

  const selectedSize = useMemo(
    () => SIZE_OPTIONS.find((s) => s.id === selectedSizeId) || SIZE_OPTIONS[1],
    [selectedSizeId]
  );

  const parsedBudget = Number(customBudget) || 0;

  const selectedFlowerItems = useMemo(
    () =>
      flowers
        .filter((f) => (selectedFlowers[f.id] || 0) > 0)
        .map((f) => {
          const qty = selectedFlowers[f.id];
          return {
            ...f,
            qty,
            subtotal: qty * f.pricePerStem,
          };
        }),
    [flowers, selectedFlowers]
  );

  const flowersTotal = useMemo(
    () => selectedFlowerItems.reduce((sum, item) => sum + item.subtotal, 0),
    [selectedFlowerItems]
  );

  const isMixSelected = Boolean(selectedFlowers['mix-bebas']);

  const totalSelectedStems = useMemo(() => {
    if (isMixSelected) return 0;
    return selectedFlowerItems.reduce((sum, item) => sum + item.qty, 0);
  }, [isMixSelected, selectedFlowerItems]);

  const arrangementSummary = useMemo(() => {
    const hasManualFlowers = !isMixSelected && selectedFlowerItems.length > 0;

    if (pricingMode === 'budget') {
      const floristBudget = Math.max(0, parsedBudget - flowersTotal);

      if (parsedBudget < 30000 || parsedBudget > 300000) {
        return {
          exceeded: true,
          floristBudget: 0,
          modeTag: 'CUSTOM BUDGET',
          label: 'Nominal budget harus antara Rp 30.000 – Rp 300.000.',
          text: 'Nominal budget harus antara Rp 30.000 – Rp 300.000.',
        };
      }

      if (hasManualFlowers && parsedBudget < flowersTotal) {
        const msg = `Budget kustom (${formatRupiah(parsedBudget)}) kurang dari total harga bunga (${formatRupiah(flowersTotal)}).`;
        return {
          exceeded: true,
          floristBudget: 0,
          modeTag: 'CUSTOM BUDGET',
          label: msg,
          text: msg,
        };
      }

      if (!hasManualFlowers) {
        return {
          exceeded: false,
          floristBudget: parsedBudget,
          modeTag: 'CUSTOM BUDGET',
          label: 'Seluruh isi dipercayakan ke florist (sesuai budget)',
          text: `Seluruh isi dipercayakan ke florist — Senilai ${formatRupiah(parsedBudget)}`,
        };
      }

      return {
        exceeded: false,
        floristBudget,
        modeTag: 'CUSTOM BUDGET',
        label: 'Dipercayakan ke florist (menyesuaikan sisa budget)',
        text: `Dipercayakan ke florist (sisa budget) — Senilai ${formatRupiah(floristBudget)}`,
      };
    }

    const { minStems, maxStems, label, priceDelta } = selectedSize;
    const floristBudget = Math.max(0, priceDelta - flowersTotal);
    const modeTag = `SIZE ${label}`;

    if (!hasManualFlowers) {
      const rangeText = maxStems ? `${minStems}–${maxStems} tangkai` : `${minStems}+ tangkai`;
      return {
        exceeded: false,
        floristBudget: priceDelta,
        modeTag,
        label: `Seluruh isi (${rangeText}) dipercayakan ke florist`,
        text: `Seluruh isi (${rangeText}) dipercayakan ke florist — Senilai ${formatRupiah(priceDelta)}`,
      };
    }

    if (maxStems !== null && totalSelectedStems > maxStems) {
      return {
        exceeded: true,
        floristBudget: 0,
        modeTag,
        label: `Jumlah tangkai pilihan (${totalSelectedStems} tangkai) melebihi kapasitas Size ${label} (${minStems}–${maxStems} tangkai). Silakan naikkan ukuran atau kurangi tangkai.`,
        text: `Jumlah tangkai pilihan (${totalSelectedStems} tangkai) melebihi kapasitas Size ${label} (${minStems}–${maxStems} tangkai). Silakan naikkan ukuran atau kurangi tangkai.`,
      };
    }

    const remMin = Math.max(0, minStems - totalSelectedStems);
    if (maxStems === null) {
      const lbl =
        remMin === 0
          ? 'Sesuai kapasitas minimum Size XL (tambahan menyesuaikan florist)'
          : `Dipercayakan ke florist: ${remMin}+ tangkai`;
      return {
        exceeded: false,
        floristBudget,
        modeTag,
        label: lbl,
        text: `${lbl} — Senilai ${formatRupiah(floristBudget)}`,
      };
    }

    const remMax = Math.max(0, maxStems - totalSelectedStems);
    const lbl =
      remMax === 0
        ? 'Kapasitas tangkai penuh sesuai pilihan Anda'
        : `Dipercayakan ke florist: ${remMin}–${remMax} tangkai`;
    return {
      exceeded: false,
      floristBudget,
      modeTag,
      label: lbl,
      text: `${lbl} — Senilai ${formatRupiah(floristBudget)}`,
    };
  }, [
    pricingMode,
    parsedBudget,
    selectedSize,
    flowersTotal,
    isMixSelected,
    selectedFlowerItems.length,
    totalSelectedStems,
  ]);

  const flowersSummaryText = useMemo(() => {
    if (isMixSelected || selectedFlowerItems.length === 0) {
      return 'Mix Bebas (Dipercayakan ke florist)';
    }
    return selectedFlowerItems
      .map((f) => `${f.qty} tangkai ${f.name}`)
      .join(', ');
  }, [isMixSelected, selectedFlowerItems]);

  const handleToggleFlower = (flowerId) => {
    if (flowerId === 'mix-bebas') {
      setSelectedFlowers((prev) =>
        prev['mix-bebas'] ? {} : { 'mix-bebas': 1 }
      );
      return;
    }

    if (isMixSelected) return;

    setSelectedFlowers((prev) => {
      if (prev[flowerId] > 0) return prev;
      return { ...prev, [flowerId]: 1 };
    });
  };

  const handleFlowerQty = (flowerId, delta) => {
    setSelectedFlowers((prev) => {
      const nextQty = (prev[flowerId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[flowerId];
        return copy;
      }
      return { ...prev, [flowerId]: nextQty };
    });
  };

  const pricingValidationMessage = useMemo(() => {
    const hasManualFlowers = !isMixSelected && selectedFlowerItems.length > 0;

    if (pricingMode === 'standard') {
      if (arrangementSummary?.exceeded) {
        return arrangementSummary.text;
      }
      if (hasManualFlowers && flowersTotal > selectedSize.priceDelta) {
        return `Total harga bunga (${formatRupiah(flowersTotal)}) melebihi harga Size ${selectedSize.label} (${formatRupiah(selectedSize.priceDelta)}). Silakan kurangi tangkai, pilih ukuran yang lebih besar, atau pilih Sesuaikan Budget.`;
      }
      return '';
    }

    if (parsedBudget < 30000) {
      return 'Nominal Sesuaikan Budget minimal Rp 30.000.';
    }
    if (parsedBudget > 300000) {
      return 'Nominal Sesuaikan Budget maksimal Rp 300.000.';
    }
    if (hasManualFlowers && parsedBudget < flowersTotal) {
      return `Budget kustom (${formatRupiah(parsedBudget)}) harus lebih besar atau sama dengan total harga bunga yang dipilih (${formatRupiah(flowersTotal)}).`;
    }
    return '';
  }, [
    isMixSelected,
    selectedFlowerItems.length,
    pricingMode,
    arrangementSummary,
    flowersTotal,
    selectedSize,
    parsedBudget,
  ]);

  const subtotal = useMemo(() => {
    if (pricingMode === 'budget') {
      return parsedBudget;
    }
    return selectedSize.priceDelta;
  }, [pricingMode, parsedBudget, selectedSize]);

  const appliedPromo = useMemo(() => {
    if (!appliedPromoCode) return null;
    return (
      promos.find(
        (p) => p.isActive && p.code.toUpperCase() === appliedPromoCode.toUpperCase()
      ) || null
    );
  }, [appliedPromoCode, promos]);

  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (subtotal < (appliedPromo.minOrder || 0)) return 0;
    if (appliedPromo.discountType === 'percent') {
      return Math.round((subtotal * appliedPromo.discountValue) / 100);
    }
    return Math.min(subtotal, appliedPromo.discountValue);
  }, [appliedPromo, subtotal]);

  const totalPrice = Math.max(0, subtotal - discountAmount);

  const handleApplyPromo = () => {
    const clean = promoCodeInput.trim().toUpperCase();
    if (!clean) {
      setAppliedPromoCode('');
      setPromoMessage(null);
      return;
    }
    const found = promos.find(
      (p) => p.isActive && p.code.toUpperCase() === clean
    );
    if (!found) {
      setAppliedPromoCode('');
      setPromoMessage({
        ok: false,
        text: `Kode promo "${clean}" tidak ditemukan atau tidak aktif.`,
      });
      return;
    }
    if (subtotal < (found.minOrder || 0)) {
      setAppliedPromoCode('');
      setPromoMessage({
        ok: false,
        text: `Minimal pesanan ${formatRupiah(found.minOrder)} untuk kode ${found.code}.`,
      });
      return;
    }
    setAppliedPromoCode(found.code);
    setPromoMessage({
      ok: true,
      text: `Promo ${found.code} diterapkan (${found.title}).`,
    });
  };

  const handleSelectModelFromGrid = (modelId) => {
    setSelectedModelId(modelId);
    setActiveTab('kustom');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      `*Jenis Bunga:* ${order.flowersSummary || 'Mix Bebas'}`,
      order.arrangementNote ? `*Ringkasan Rangkaian:* ${order.arrangementNote}` : null,
      `*Pilihan Harga:* ${pricingText}`,
      `*Waktu Pengambilan:* ${formatDateIndo(order.pickupDate)} pukul ${order.pickupTime} WIB`,
      order.discountAmount > 0
        ? `*Subtotal:* ${formatRupiah(order.subtotal)}\n*Potongan Promo (${order.promoCode}):* -${formatRupiah(order.discountAmount)}`
        : null,
      `*Total Estimasi:* ${formatRupiah(order.totalPrice)}`,
      `*Catatan:* ${order.notes?.trim() ? order.notes.trim() : '-'}`,
      ``,
      `Mohon konfirmasinya ya, terima kasih!`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!pickupDate || !pickupTime) {
      setFormError('Mohon tentukan tanggal dan jam pengambilan.');
      return;
    }

    if (pricingValidationMessage) {
      setFormError(pricingValidationMessage);
      return;
    }

    const newOrder = addOrder({
      customerName: user?.username || 'Pelanggan Sreang',
      customerPhone: user?.phone || '081234567890',
      modelId: selectedModel.id,
      modelName: selectedModel.name,
      wrapId: selectedWrap.id,
      wrapName: selectedWrap.name,
      selectedFlowers: selectedFlowerItems,
      flowersSummary: flowersSummaryText,
      arrangementNote: arrangementSummary?.text || null,
      pricingMode,
      sizeId: pricingMode === 'standard' ? selectedSize.id : null,
      sizeLabel: pricingMode === 'standard' ? `Size ${selectedSize.label}` : 'Custom Budget',
      customBudget: pricingMode === 'budget' ? parsedBudget : null,
      subtotal,
      promoCode: discountAmount > 0 ? appliedPromo?.code : null,
      discountAmount,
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
        <section className="min-h-[calc(100vh-72px)] bg-sreang-cream py-12 pb-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-9 text-center">
              <h1 className="mb-2.5 font-serif text-3xl tracking-wider text-sreang-green sm:text-4xl">
                KATALOG
              </h1>
              <div className="mx-auto mb-5 h-px w-56 bg-sreang-green/35" />

          <div className="inline-flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('buket')}
                      className={`min-w-40 cursor-pointer rounded-full border-2 px-6 py-2.5 text-sm font-semibold transition ${activeTab === 'buket'
                          ? 'border-sreang-green bg-sreang-green text-white shadow-sm'
                          : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                        }`}
                    >
                    Buket Bunga
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('kustom')}
                    className={`min-w-40 cursor-pointer rounded-full border-2 px-6 py-2.5 text-sm font-semibold transition ${activeTab === 'kustom'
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
                        {availableModels.map((model) => {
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
                    <div className="relative mb-3.5 grid h-36 w-full place-items-center overflow-hidden rounded-xl bg-sreang-cream">
                      {model.imageUrl ? (
                        <img
                          src={model.imageUrl}
                          alt={model.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <BouquetIllustration
                          petalColor={model.petalColor}
                          accentColor={model.accentColor}
                          size={120}
                        />
                      )}
                      {model.popular && (
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-sreang-yellow px-2.5 py-0.5 text-[11px] font-bold text-sreang-ink">
                          Favorit
                        </span>
                      )}
                    </div>

                    <h2 className="mb-1 font-serif text-lg text-sreang-green">
                      {model.name}
                    </h2>
                    <p className="text-xs leading-relaxed text-sreang-muted">
                      {model.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('kustom');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-w-72 cursor-pointer rounded-full bg-sreang-green px-8 py-3.5 text-base font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-sreang-green-dark"
              >
                Pesan & Kustomisasi Buket
              </button>
            </div>
          </div>
        )}

                        {/* TAB 2: FORM KUSTOMISASI & PEMESANAN */ }
        {activeTab === 'kustom' && (
          <form
            id="katalog-form"
            onSubmit={handleOrderSubmit}
            className="mx-auto flex max-w-4xl flex-col gap-8"
          >
            {/* 1. Pilih Model */}
            <div>
              <h2 className="mb-3.5 text-base font-bold text-sreang-green">
                1. Pilih Model Buket
              </h2>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
                {availableModels.map((model) => {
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
                      {model.imageUrl ? (
                        <img
                          src={model.imageUrl}
                          alt={model.name}
                          className="h-20 w-20 rounded-xl object-cover"
                        />
                      ) : (
                        <BouquetIllustration
                          petalColor={model.petalColor}
                          accentColor={model.accentColor}
                          wrapColor={selectedWrap.swatch}
                          size={82}
                        />
                      )}
                      <span className="text-xs font-semibold text-sreang-ink">
                        {model.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Pilih Wrap */}
            <div>
              <h2 className="mb-3.5 text-base font-bold text-sreang-green">
                2. Pilih Jenis Wrap
              </h2>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {availableWraps.map((wrap) => {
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
                      {wrap.imageUrl ? (
                        <img
                          src={wrap.imageUrl}
                          alt={wrap.name}
                          className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
                        />
                      ) : (
                        <span
                          className="grid h-14 w-14 place-items-center rounded-xl border-2"
                          style={{
                            backgroundColor: wrap.swatch,
                            borderColor: wrap.border,
                          }}
                        >
                          {active && <Check size={20} className="text-sreang-green" />}
                        </span>
                      )}
                      <span className="text-sm font-semibold text-sreang-ink">
                        {wrap.name}
                      </span>
                      <span className="text-xs text-sreang-muted">{wrap.note}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Pilih Jenis Bunga */}
            <div>
              <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-sreang-green">
                    3. Pilih Jenis Bunga
                  </h2>
                  {isMixSelected && (
                    <p className="mt-1 text-xs font-medium text-sreang-green">
                      Pilihan bunga dipercayakan ke pihak Sreang Florist. Klik ulang{' '}
                      <strong>Mix Bebas</strong> jika ingin memilih jenis bunga secara manual.
                    </p>
                  )}
                </div>
                {!isMixSelected && selectedFlowerItems.length > 0 && (
                  <span className="text-xs font-semibold text-sreang-green">
                    Total Bunga: {formatRupiah(flowersTotal)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
                {flowers.map((flower) => {
                  const qty = selectedFlowers[flower.id] || 0;
                  const isSelected = qty > 0;
                  const isDisabled = !flower.isMix && isMixSelected;
                  const itemSubtotal = qty * flower.pricePerStem;

                  return (
                    <div key={flower.id} className="flex flex-col">
                      <div
                        role="button"
                        tabIndex={isDisabled ? -1 : 0}
                        aria-disabled={isDisabled}
                        onClick={() => handleToggleFlower(flower.id)}
                        onKeyDown={(e) => {
                          if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            handleToggleFlower(flower.id);
                          }
                        }}
                        className={`flex flex-1 flex-col items-center justify-between gap-2 rounded-2xl px-3 py-4 text-center transition ${
                          isDisabled
                            ? 'cursor-not-allowed border border-slate-200 bg-slate-100/80 opacity-45'
                            : isSelected
                              ? 'cursor-pointer border-2 border-sreang-green bg-sreang-mint-soft shadow-md'
                              : 'cursor-pointer border border-sreang-yellow bg-white hover:-translate-y-0.5 hover:shadow-sm'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-1.5">
                          <span
                            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 shadow-xs"
                            style={{ backgroundColor: flower.color }}
                          >
                            {isSelected && (
                              <Check
                                size={16}
                                className={
                                  flower.color === '#F8FAFC' ||
                                  flower.color === '#F1F5F9' ||
                                  flower.color === '#FDE047' ||
                                  flower.color === '#FACC15'
                                    ? 'text-sreang-green'
                                    : 'text-white'
                                }
                              />
                            )}
                          </span>
                          <span className="text-sm font-semibold text-sreang-ink">
                            {flower.name}
                          </span>
                          <span className="text-xs font-bold text-sreang-green">
                            {flower.isMix
                              ? 'Dipercayakan ke florist'
                              : `${formatRupiah(flower.pricePerStem)} / tangkai`}
                          </span>
                        </div>

                        {isSelected && !flower.isMix && (
                          <div
                            className="mt-1 flex items-center gap-2.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              aria-label={`Kurangi ${flower.name}`}
                              onClick={() => handleFlowerQty(flower.id, -1)}
                              className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border border-sreang-green bg-white text-sreang-green transition hover:bg-sreang-green hover:text-white"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="min-w-6 text-sm font-bold text-sreang-ink">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Tambah ${flower.name}`}
                              onClick={() => handleFlowerQty(flower.id, 1)}
                              className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-sreang-green text-white transition hover:bg-sreang-green-dark"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      {isSelected && (
                        <p className="mt-1.5 text-center text-[11px] font-semibold text-sreang-green">
                          {flower.isMix
                            ? 'Bunga dipilih & dirangkai florist'
                            : `${qty} tangkai ${flower.name} = ${formatRupiah(itemSubtotal)}`}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. Pilih Mode Harga */}
            <div>
              <h2 className="mb-3.5 text-base font-bold text-sreang-green">
                4. Pilih Ukuran atau Sesuaikan Budget
              </h2>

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
                  Sesuaikan Budget (Rp 30.000 – Rp 300.000)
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
                          {formatRupiah(size.priceDelta)}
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
                    Masukkan Nominal Budget All-In (Rp 30.000 – Rp 300.000)
                  </label>
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-sreang-green">Rp</span>
                    <RupiahInput
                      id="custom-budget-input"
                      className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none focus:ring-2 focus:ring-sreang-green/20"
                      value={customBudget}
                      onValueChange={(num) => setCustomBudget(num)}
                    />
                  </div>
                  <p className="mt-2 text-xs text-sreang-muted">
                    Tim florist kami akan menyesuaikan komposisi tangkai & wrap agar
                    optimal sesuai budget Anda ({formatRupiah(parsedBudget)}).
                  </p>
                </div>
              )}

              {arrangementSummary && (
                <div
                  className={`mt-4 rounded-2xl border p-4 text-sm shadow-sm ${
                    arrangementSummary.exceeded
                      ? 'border-rose-300 bg-rose-50 text-rose-800'
                      : 'border-sreang-green/30 bg-white text-sreang-ink'
                  }`}
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-200 pb-2 text-xs font-bold uppercase tracking-wider text-sreang-green">
                    <span>Ringkasan Rangkaian</span>
                    <span>
                      {arrangementSummary.modeTag} • Terpilih: {totalSelectedStems} tangkai
                    </span>
                  </div>

                  {!isMixSelected && selectedFlowerItems.length > 0 && (
                    <div className="mb-2.5 space-y-1.5 border-b border-dashed border-slate-200 pb-2.5">
                      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
                        {selectedFlowerItems.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="text-sreang-ink">
                              {item.name} <strong>×{item.qty}</strong>
                            </span>
                            <span className="font-semibold text-sreang-green">
                              {formatRupiah(item.subtotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-center justify-between pt-1 text-xs font-bold text-sreang-muted">
                        <span>Total Bunga Dipilih</span>
                        <span className="text-sreang-green">
                          {formatRupiah(flowersTotal)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="m-0 font-semibold">{arrangementSummary.label}</p>
                    {!arrangementSummary.exceeded && (
                      <span className="text-sm font-bold text-sreang-green">
                        {formatRupiah(arrangementSummary.floristBudget)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {pricingValidationMessage && (
                <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
                  {pricingValidationMessage}
                </div>
              )}
            </div>

            {/* 4. Waktu Pengambilan & Catatan */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-sreang-yellow bg-white p-5">
                <h2 className="mb-3.5 flex items-center gap-2 text-base font-bold text-sreang-green">
                  <Calendar size={18} />
                  5. Tentukan Waktu Ambil
                </h2>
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
                <h2 className="mb-3.5 text-base font-bold text-sreang-green">
                  6. Catatan Tambahan (Opsional)
                </h2>
                <textarea
                  rows={3}
                  className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none focus:ring-2 focus:ring-sreang-green/20"
                  placeholder="Contoh: Isi kartu ucapan, request warna pita, atau nuansa bunga..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Kode Promo / Potongan Harga Dinamis */}
            <div className="rounded-2xl border border-sreang-yellow bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-sreang-green">
                  7. Kode Promo / Potongan Harga (Opsional)
                </h2>
                {promos.some((p) => p.isActive) && (
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="text-sreang-muted">Tersedia:</span>
                    {promos
                      .filter((p) => p.isActive)
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPromoCodeInput(p.code)}
                          className="cursor-pointer rounded-full bg-sreang-yellow-soft px-2.5 py-0.5 font-semibold text-sreang-green hover:bg-sreang-yellow/40"
                        >
                          {p.code}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <input
                  type="text"
                  className="min-w-48 flex-1 rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm uppercase text-sreang-ink focus:border-sreang-green focus:outline-none focus:ring-2 focus:ring-sreang-green/20"
                  placeholder="Masukkan kode promo (mis. SREANG10)"
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="cursor-pointer rounded-xl bg-sreang-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sreang-green-dark"
                >
                  Terapkan
                </button>
                {appliedPromoCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setPromoCodeInput('');
                      setAppliedPromoCode('');
                      setPromoMessage(null);
                    }}
                    className="cursor-pointer rounded-xl border border-rose-300 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Hapus
                  </button>
                )}
              </div>

              {promoMessage && (
                <p
                  className={`mt-2 text-xs font-semibold ${
                    promoMessage.ok ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {promoMessage.text}
                </p>
              )}
            </div>

            {/* Card Ringkasan Keseluruhan Pesanan */}
            <div className="rounded-2xl border-2 border-sreang-green/35 bg-white p-6 shadow-sm">
              <h2 className="mb-4 border-b border-dashed border-slate-200 pb-3 text-base font-bold text-sreang-green">
                Ringkasan Pesanan Anda
              </h2>

              <dl className="m-0 grid grid-cols-1 gap-y-2.5 text-sm sm:grid-cols-2 sm:gap-x-6">
                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-sreang-muted">Model Buket</dt>
                  <dd className="m-0 font-semibold text-sreang-ink">
                    {selectedModel.name}
                  </dd>
                </div>

                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-sreang-muted">Jenis Wrap</dt>
                  <dd className="m-0 font-semibold text-sreang-ink">
                    {selectedWrap.name}
                  </dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="mb-1 text-xs text-sreang-muted">Jenis Bunga</dt>
                  <dd className="m-0 font-semibold text-sreang-ink">
                    {isMixSelected || selectedFlowerItems.length === 0 ? (
                      <span>Mix Bebas (Dipercayakan ke florist)</span>
                    ) : (
                      <ol className="m-0 flex list-decimal flex-col gap-1 pl-5">
                        {selectedFlowerItems.map((item) => (
                          <li key={item.id}>
                            {item.name} ×{item.qty} ({formatRupiah(item.subtotal)})
                          </li>
                        ))}
                      </ol>
                    )}
                    {arrangementSummary && (
                      <p
                        className={`mt-1.5 text-xs font-medium ${
                          arrangementSummary.exceeded
                            ? 'text-rose-600'
                            : 'text-sreang-green'
                        }`}
                      >
                        {arrangementSummary.text}
                      </p>
                    )}
                  </dd>
                </div>

                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-sreang-muted">Ukuran / Budget</dt>
                  <dd className="m-0 font-semibold text-sreang-ink">
                    {pricingMode === 'standard'
                      ? `Size ${selectedSize.label} (${formatRupiah(selectedSize.priceDelta)})`
                      : `Sesuaikan Budget (${formatRupiah(parsedBudget)})`}
                  </dd>
                </div>

                <div className="flex justify-between gap-2 sm:block">
                  <dt className="text-xs text-sreang-muted">Waktu Pengambilan</dt>
                  <dd className="m-0 font-semibold text-sreang-ink">
                    {formatDateIndo(pickupDate)} • {pickupTime} WIB
                  </dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-xs text-sreang-muted">Catatan Tambahan</dt>
                  <dd className="m-0 font-medium text-sreang-ink">
                    {notes.trim() ? notes.trim() : '-'}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-dashed border-slate-200 pt-4">
                {discountAmount > 0 ? (
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-sreang-muted">
                        Kode Promo Diterapkan
                      </span>
                      <span className="rounded-full bg-sreang-yellow-soft px-3 py-0.5 text-xs font-bold text-sreang-green">
                        {appliedPromo?.code} ({appliedPromo?.title})
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sreang-muted">
                        Harga Sebelum Potongan
                      </span>
                      <span className="font-medium text-sreang-muted line-through">
                        {formatRupiah(subtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sreang-muted">Potongan Harga</span>
                      <span className="font-semibold text-emerald-700">
                        - {formatRupiah(discountAmount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-base">
                      <span className="font-bold text-sreang-ink">
                        Total Setelah Dipotong
                      </span>
                      <span className="text-lg font-bold text-sreang-green">
                        {formatRupiah(totalPrice)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-base">
                    <span className="font-bold text-sreang-ink">Total Harga</span>
                    <span className="text-lg font-bold text-sreang-green">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>
                )}
              </div>
            </div>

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
                {discountAmount > 0 && (
                  <div className="mt-1 text-xs text-emerald-200">
                    Subtotal {formatRupiah(subtotal)} • Potongan{' '}
                    {appliedPromo?.code}: -{formatRupiah(discountAmount)}
                  </div>
                )}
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
  );
}
