import { Link } from 'react-router-dom';
import { Check, MessageCircle, Calendar } from 'lucide-react';
import { SIZE_OPTIONS } from '../data/mockData';
import { formatRupiah } from '../shared/utils/formatters';
import BouquetIllustration from '../components/BouquetIllustration';
import RupiahInput from '../components/RupiahInput';
import {
  ArrangementSummaryCard,
  FlowerSelector,
  OrderSummaryCard,
  useCatalogOrder,
} from '../features/catalog';

export default function CatalogPage() {
  const order = useCatalogOrder();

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
              onClick={() => order.setActiveTab('buket')}
              className={`min-w-40 cursor-pointer rounded-full border-2 px-6 py-2.5 text-sm font-semibold transition ${
                order.activeTab === 'buket'
                  ? 'border-sreang-green bg-sreang-green text-white shadow-sm'
                  : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
              }`}
            >
              Buket Bunga
            </button>
            <button
              type="button"
              onClick={() => order.setActiveTab('kustom')}
              className={`min-w-40 cursor-pointer rounded-full border-2 px-6 py-2.5 text-sm font-semibold transition ${
                order.activeTab === 'kustom'
                  ? 'border-sreang-green bg-sreang-green text-white shadow-sm'
                  : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
              }`}
            >
              Kustom Buket
            </button>
          </div>
        </div>

        {/* TAB 1: KATALOG MODEL BUKET */}
        {order.activeTab === 'buket' && (
          <div>
            {order.availableModels.length === 0 ? (
              <div className="rounded-2xl border border-[#DDE6E1] bg-white p-10 text-center text-sm text-sreang-muted">
                Belum ada model buket yang tersedia saat ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {order.availableModels.map((model) => {
                  const isSelected = model.id === order.selectedModelId;
                  return (
                    <div
                      key={model.id}
                      onClick={() => order.handleSelectModelFromGrid(model.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          order.handleSelectModelFromGrid(model.id);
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
            )}

            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => {
                  order.setActiveTab('kustom');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-w-72 cursor-pointer rounded-full bg-sreang-green px-8 py-3.5 text-base font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-sreang-green-dark"
              >
                Pesan & Kustomisasi Buket
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: FORM KUSTOMISASI & PEMESANAN */}
        {order.activeTab === 'kustom' && (
          <form
            id="katalog-form"
            onSubmit={order.handleOrderSubmit}
            className="mx-auto flex max-w-4xl flex-col gap-8"
          >
            {/* 1. Pilih Model */}
            <div>
              <h2 className="mb-3.5 text-base font-bold text-sreang-green">
                1. Pilih Model Buket
              </h2>
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
                {order.availableModels.map((model) => {
                  const active = model.id === order.selectedModelId;
                  return (
                    <button
                      type="button"
                      key={model.id}
                      onClick={() => order.setSelectedModelId(model.id)}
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
                          wrapColor={order.selectedWrap.swatch}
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
                {order.availableWraps.map((wrap) => {
                  const active = wrap.id === order.selectedWrapId;
                  return (
                    <button
                      type="button"
                      key={wrap.id}
                      onClick={() => order.setSelectedWrapId(wrap.id)}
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
            <FlowerSelector
              flowers={order.flowers}
              selectedFlowers={order.selectedFlowers}
              isMixSelected={order.isMixSelected}
              flowersTotal={order.flowersTotal}
              selectedFlowerCount={order.selectedFlowerItems.length}
              onToggleFlower={order.handleToggleFlower}
              onChangeQty={order.handleFlowerQty}
            />

            {/* 4. Pilih Mode Harga */}
            <div>
              <h2 className="mb-3.5 text-base font-bold text-sreang-green">
                4. Pilih Ukuran atau Sesuaikan Budget
              </h2>

              <div className="mb-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => order.setPricingMode('standard')}
                  className={`cursor-pointer rounded-full border-2 px-5 py-2 text-sm font-semibold transition ${
                    order.pricingMode === 'standard'
                      ? 'border-sreang-green bg-sreang-green text-white'
                      : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                  }`}
                >
                  Ukuran Standar (S / M / L / XL)
                </button>
                <button
                  type="button"
                  onClick={() => order.setPricingMode('budget')}
                  className={`cursor-pointer rounded-full border-2 px-5 py-2 text-sm font-semibold transition ${
                    order.pricingMode === 'budget'
                      ? 'border-sreang-green bg-sreang-green text-white'
                      : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                  }`}
                >
                  Sesuaikan Budget (Rp 30.000 – Rp 300.000)
                </button>
              </div>

              {order.pricingMode === 'standard' ? (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  {SIZE_OPTIONS.map((size) => {
                    const active = size.id === order.selectedSizeId;
                    return (
                      <button
                        type="button"
                        key={size.id}
                        onClick={() => order.setSelectedSizeId(size.id)}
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
                      value={order.customBudget}
                      onValueChange={(num) => order.setCustomBudget(num)}
                    />
                  </div>
                  <p className="mt-2 text-xs text-sreang-muted">
                    Tim florist kami akan menyesuaikan komposisi tangkai & wrap agar
                    optimal sesuai budget Anda ({formatRupiah(order.parsedBudget)}).
                  </p>
                </div>
              )}

              <ArrangementSummaryCard
                arrangementSummary={order.arrangementSummary}
                totalSelectedStems={order.totalSelectedStems}
                isMixSelected={order.isMixSelected}
                selectedFlowerItems={order.selectedFlowerItems}
                flowersTotal={order.flowersTotal}
              />

              {order.pricingValidationMessage && (
                <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
                  {order.pricingValidationMessage}
                </div>
              )}
            </div>

            {/* 5 & 6. Waktu Pengambilan & Catatan */}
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
                      value={order.pickupDate}
                      onChange={(e) => order.setPickupDate(e.target.value)}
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
                      value={order.pickupTime}
                      onChange={(e) => order.setPickupTime(e.target.value)}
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
                  value={order.notes}
                  onChange={(e) => order.setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* 7. Kode Promo */}
            <div className="rounded-2xl border border-sreang-yellow bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-sreang-green">
                  7. Kode Promo / Potongan Harga (Opsional)
                </h2>
                {order.promos.some((p) => p.isActive) && (
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="text-sreang-muted">Tersedia:</span>
                    {order.promos
                      .filter((p) => p.isActive)
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => order.setPromoCodeInput(p.code)}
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
                  value={order.promoCodeInput}
                  onChange={(e) => order.setPromoCodeInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={order.handleApplyPromo}
                  className="cursor-pointer rounded-xl bg-sreang-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sreang-green-dark"
                >
                  Terapkan
                </button>
                {order.appliedPromoCode && (
                  <button
                    type="button"
                    onClick={order.clearPromo}
                    className="cursor-pointer rounded-xl border border-rose-300 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Hapus
                  </button>
                )}
              </div>

              {order.promoMessage && (
                <p
                  className={`mt-2 text-xs font-semibold ${
                    order.promoMessage.ok ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {order.promoMessage.text}
                </p>
              )}
            </div>

            {/* Ringkasan Keseluruhan Pesanan */}
            <OrderSummaryCard
              selectedModel={order.selectedModel}
              selectedWrap={order.selectedWrap}
              isMixSelected={order.isMixSelected}
              selectedFlowerItems={order.selectedFlowerItems}
              arrangementSummary={order.arrangementSummary}
              pricingMode={order.pricingMode}
              selectedSize={order.selectedSize}
              parsedBudget={order.parsedBudget}
              pickupDate={order.pickupDate}
              pickupTime={order.pickupTime}
              notes={order.notes}
              appliedPromo={order.appliedPromo}
              discountAmount={order.discountAmount}
              subtotal={order.subtotal}
              totalPrice={order.totalPrice}
            />

            {order.formError && (
              <div className="rounded-xl bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-800">
                {order.formError}
              </div>
            )}

            {/* Tombol Pesan Sekarang */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-sreang-green px-6 py-5 text-white shadow-lg">
              <div>
                <div className="text-xs text-white/80">
                  Ringkasan: {order.selectedModel.name} • {order.selectedWrap.name} •{' '}
                  {order.pricingMode === 'standard'
                    ? `Size ${order.selectedSize.label}`
                    : 'Custom Budget'}
                </div>
                {order.discountAmount > 0 && (
                  <div className="mt-1 text-xs text-emerald-200">
                    Subtotal {formatRupiah(order.subtotal)} • Potongan{' '}
                    {order.appliedPromo?.code}: -{formatRupiah(order.discountAmount)}
                  </div>
                )}
                <div className="text-2xl font-bold text-sreang-yellow">
                  Total: {formatRupiah(order.totalPrice)}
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

            {order.lastCreatedOrder && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sreang-mint bg-sreang-mint-soft px-5 py-4">
                <div>
                  <strong className="text-sm text-sreang-green">
                    Pesanan {order.lastCreatedOrder.order.id} tersimpan di Keranjang!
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
                    href={order.lastCreatedOrder.waUrl}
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
