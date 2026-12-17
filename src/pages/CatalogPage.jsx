import { Link } from 'react-router-dom';
import { Check, Loader2, MessageCircle, Calendar, Image as ImageIcon } from 'lucide-react';
import { formatRupiah } from '../shared/utils/formatters';
import RupiahInput from '../components/RupiahInput';
import {
  ArrangementSummaryCard,
  FlowerSelector,
  OrderSummaryCard,
  ReadyPackageSection,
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
            {(order.katalog.length > 0
              ? order.katalog
              : [{ id: 'buket', name: 'Buket Bunga', isActive: true }]
            ).map((kat) => {
              const isInactive = kat.isActive === false;
              const isActiveTab = order.activeTab === kat.id;
              return (
                <button
                  key={kat.id}
                  type="button"
                  onClick={() => order.setActiveTab(kat.id)}
                  className={`inline-flex min-w-40 cursor-pointer items-center justify-center gap-2 rounded-full border-2 px-6 py-2.5 text-sm font-semibold transition ${
                    isActiveTab
                      ? 'border-sreang-green bg-sreang-green text-white shadow-sm'
                      : isInactive
                        ? 'border-sreang-green/40 text-sreang-muted hover:border-sreang-green hover:text-sreang-green'
                        : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                  }`}
                >
                  <span>{kat.name}</span>
                  {isInactive && (
                    <span className="rounded-full bg-rose-600/15 px-2 py-0.5 text-[10px] font-bold text-rose-600 [[data-theme=dark]_&]:text-rose-300">
                      Tidak Tersedia
                    </span>
                  )}
                </button>
              );
            })}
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

        {/* TAB 1+: KATALOG PER KATEGORI */}
        {order.activeTab !== 'kustom' && (
          <ReadyPackageSection
            catalogId={order.activeTab}
            catalogName={order.activeCategory?.name || 'Buket Bunga'}
            isCategoryActive={order.activeCategory ? order.activeCategory.isActive !== false : true}
            onSelectCustomTab={() => order.setActiveTab('kustom')}
          />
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
              <div className="grid max-w-lg grid-cols-2 gap-4">
                {order.isLoadingInitial
                  ? [1, 2].map((n) => (
                      <div
                        key={n}
                        className="flex animate-pulse flex-col items-center rounded-2xl border border-sreang-yellow/40 bg-white p-4"
                      >
                        <div className="mb-3 aspect-[3/4] w-full rounded-xl bg-sreang-cream" />
                        <div className="h-6 w-2/3 rounded bg-slate-200" />
                      </div>
                    ))
                  : order.models.map((model) => {
                  const isOutOfStock = model.isAvailable === false;
                  const active = !isOutOfStock && model.id === order.selectedModel?.id;
                  return (
                    <button
                      type="button"
                      key={model.id}
                      disabled={isOutOfStock}
                      onClick={() => {
                        if (!isOutOfStock) order.setSelectedModelId(model.id);
                      }}
                      className={`flex flex-col items-center rounded-2xl bg-white p-4 text-center transition ${
                        isOutOfStock
                          ? 'cursor-not-allowed border border-slate-200 bg-slate-100/80 opacity-50'
                          : active
                            ? 'cursor-pointer border-2 border-sreang-green bg-sreang-mint-soft/30 shadow-md hover:-translate-y-0.5'
                            : 'cursor-pointer border border-sreang-yellow shadow-sm hover:-translate-y-0.5 hover:shadow-md'
                      }`}
                    >
                      <div className="relative mb-3 grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-xl bg-sreang-cream">
                        {model.imageUrl ? (
                          <img
                            src={model.imageUrl}
                            alt={model.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon size={32} className="text-sreang-muted/40" />
                        )}
                        {model.isFavorite && !isOutOfStock && (
                          <span className="absolute right-2.5 top-2.5 rounded-full bg-sreang-yellow px-2.5 py-0.5 text-[11px] font-bold text-sreang-ink">
                            Favorit
                          </span>
                        )}
                        {isOutOfStock ? (
                          <span className="absolute left-2.5 top-2.5 inline-flex items-center rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            Habis
                          </span>
                        ) : (
                          active && (
                            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-sreang-green px-2.5 py-0.5 text-[11px] font-semibold text-white">
                              <Check size={12} />
                              Dipilih
                            </span>
                          )
                        )}
                      </div>
                      <span className="font-serif text-base text-sreang-green">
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
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {order.isLoadingInitial
                  ? [1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="flex animate-pulse flex-col items-center rounded-2xl border border-sreang-yellow/40 bg-white p-4"
                      >
                        <div className="mb-3 aspect-[3/4] w-full rounded-xl bg-sreang-cream" />
                        <div className="h-6 w-3/4 rounded bg-slate-200" />
                        <div className="mt-1 h-4 w-1/2 rounded bg-slate-200" />
                      </div>
                    ))
                  : order.wraps.map((wrap) => {
                  const isOutOfStock = wrap.isAvailable === false;
                  const active = !isOutOfStock && wrap.id === order.selectedWrap?.id;
                  return (
                    <button
                      type="button"
                      key={wrap.id}
                      disabled={isOutOfStock}
                      onClick={() => {
                        if (!isOutOfStock) order.setSelectedWrapId(wrap.id);
                      }}
                      className={`flex flex-col items-center rounded-2xl bg-white p-4 text-center transition ${
                        isOutOfStock
                          ? 'cursor-not-allowed border border-slate-200 bg-slate-100/80 opacity-50'
                          : active
                            ? 'cursor-pointer border-2 border-sreang-green bg-sreang-mint-soft/30 shadow-md hover:-translate-y-0.5'
                            : 'cursor-pointer border border-sreang-yellow shadow-sm hover:-translate-y-0.5 hover:shadow-md'
                      }`}
                    >
                      <div className="relative mb-3 grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-xl bg-sreang-cream">
                        {wrap.imageUrl ? (
                          <img
                            src={wrap.imageUrl}
                            alt={wrap.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon size={30} className="text-sreang-muted/40" />
                        )}
                        {isOutOfStock ? (
                          <span className="absolute left-2.5 top-2.5 inline-flex items-center rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            Habis
                          </span>
                        ) : (
                          active && (
                            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-sreang-green px-2.5 py-0.5 text-[11px] font-semibold text-white">
                              <Check size={12} />
                              Dipilih
                            </span>
                          )
                        )}
                      </div>
                      <span className="font-serif text-base text-sreang-green">
                        {wrap.name}
                      </span>
                      <span className="mt-0.5 text-xs text-sreang-muted">
                        {wrap.note}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Pilih Jenis Bunga */}
            <FlowerSelector
              flowers={order.flowers}
              isLoading={order.isLoadingInitial}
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
                order.isLoadingInitial ? (
                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="flex animate-pulse flex-col items-center gap-1.5 rounded-2xl border border-sreang-yellow/40 bg-white px-3 py-4"
                      >
                        <div className="h-12 w-12 rounded-full bg-slate-200" />
                        <div className="h-5 w-16 rounded bg-slate-200" />
                        <div className="h-4 w-24 rounded bg-slate-200" />
                        <div className="h-4 w-20 rounded bg-slate-200" />
                      </div>
                    ))}
                  </div>
                ) : order.sizes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-sreang-yellow bg-white p-6 text-center text-xs text-sreang-muted">
                    Data ukuran buket belum tersedia dari backend.
                  </div>
                ) : (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  {order.sizes.map((size) => {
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
                )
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
                disabled={order.isSubmitting}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-sreang-yellow px-7 py-3.5 text-base font-semibold text-sreang-ink transition hover:-translate-y-0.5 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {order.isSubmitting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <MessageCircle size={18} />
                )}
                {order.isSubmitting ? 'Menyimpan Pesanan...' : 'Pesan Sekarang'}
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
