import { Link } from 'react-router-dom';
import { Calendar, Check, Image as ImageIcon, MessageCircle, PackageX } from 'lucide-react';
import { formatRupiah } from '../../../shared/utils/formatters';
import { useReadyPackageOrder } from '../hooks/useReadyPackageOrder';
import OrderConfirmWhatsAppModal from './OrderConfirmWhatsAppModal';

export default function ReadyPackageSection({
  catalogId = 'buket',
  catalogName = 'Buket Bunga',
  isCategoryActive = true,
  onSelectCustomTab,
}) {
  const pkg = useReadyPackageOrder(catalogId);

  if (pkg.isLoadingInitial) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="flex animate-pulse flex-col items-center rounded-2xl border border-sreang-yellow/40 bg-white p-3 text-center sm:p-5"
          >
            <div className="mb-2.5 aspect-[3/4] w-full rounded-xl bg-sreang-cream sm:mb-3.5" />
            <div className="mb-1 h-5 w-3/4 rounded bg-slate-200 sm:h-7" />
            <div className="mb-1.5 h-3 w-full rounded bg-slate-200 sm:h-3.5" />
            <div className="mb-2.5 h-3 w-4/5 rounded bg-slate-200 sm:mb-3 sm:h-3.5" />
            <div className="flex w-full items-center justify-between border-t border-dashed border-slate-200 pt-2 sm:pt-2.5">
              <div className="h-3.5 w-16 rounded bg-slate-200 sm:h-4 sm:w-24" />
              <div className="h-5 w-14 rounded bg-slate-200 sm:h-6 sm:w-20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!isCategoryActive || pkg.packages.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-sreang-yellow/50 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-sreang-cream text-sreang-muted">
          <PackageX size={24} />
        </div>
        <h3 className="font-serif text-lg font-semibold text-sreang-green">
          {catalogName} Tidak Tersedia
        </h3>
        <p className="mt-1.5 text-sm text-sreang-muted">
          {!isCategoryActive
            ? `Kategori ${catalogName} saat ini sedang tidak tersedia.`
            : `Belum ada produk yang tersedia untuk kategori ${catalogName} saat ini.`}
        </p>
        {onSelectCustomTab && (
          <button
            type="button"
            onClick={onSelectCustomTab}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-sreang-green px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-sreang-green-dark"
          >
            Pesan Kustom Buket
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Grid Paket Buket */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {pkg.packages.map((item) => {
          const isOutOfStock = item.isAvailable === false;
          const isSelected = !isOutOfStock && item.id === pkg.selectedPackage?.id;
          return (
            <div
              key={item.id}
              onClick={() => {
                if (!isOutOfStock) pkg.handleSelectPackage(item.id);
              }}
              role="button"
              tabIndex={isOutOfStock ? -1 : 0}
              aria-disabled={isOutOfStock}
              onKeyDown={(e) => {
                if (!isOutOfStock && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  pkg.handleSelectPackage(item.id);
                }
              }}
              className={`flex flex-col items-center rounded-2xl bg-white p-3 text-center transition sm:p-5 ${
                isOutOfStock
                  ? 'cursor-not-allowed border border-slate-200 bg-slate-100/80 opacity-50'
                  : isSelected
                    ? 'cursor-pointer border-2 border-sreang-green bg-sreang-mint-soft/30 shadow-md hover:-translate-y-0.5'
                    : 'cursor-pointer border border-sreang-yellow shadow-sm hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="relative mb-2.5 grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-xl bg-sreang-cream sm:mb-3.5">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon size={34} className="text-sreang-muted/40" />
                )}
                {item.isFavorite && !isOutOfStock && (
                  <span className="absolute right-2 top-2 rounded-full bg-sreang-yellow px-2 py-0.5 text-[10px] font-bold text-sreang-ink sm:right-2.5 sm:top-2.5 sm:px-2.5 sm:text-[11px]">
                    Favorit
                  </span>
                )}
                {isOutOfStock ? (
                  <span className="absolute left-2 top-2 inline-flex items-center rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-semibold text-white sm:left-2.5 sm:top-2.5 sm:px-2.5 sm:text-[11px]">
                    Habis
                  </span>
                ) : (
                  isSelected && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-sreang-green px-2 py-0.5 text-[10px] font-semibold text-white sm:left-2.5 sm:top-2.5 sm:px-2.5 sm:text-[11px]">
                      <Check size={11} />
                      Dipilih
                    </span>
                  )
                )}
              </div>

              <h2 className="mb-1 font-serif text-sm text-sreang-green sm:text-lg">
                {item.name}
              </h2>
              <p className="mb-2.5 line-clamp-2 flex-1 text-[11px] leading-relaxed text-sreang-muted sm:mb-3 sm:line-clamp-none sm:text-xs">
                {item.description}
              </p>
              <div className="flex w-full flex-col items-start justify-between gap-0.5 border-t border-dashed border-slate-200 pt-2 text-xs sm:flex-row sm:items-center sm:pt-2.5 sm:text-sm">
                <span className="truncate text-[11px] text-sreang-muted sm:text-xs">{item.wrapName}</span>
                <strong className="text-sm text-sreang-green sm:text-base">
                  {formatRupiah(item.price)}
                </strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Pemesanan Paket Terpilih */}
      {pkg.selectedPackage && (
        <form
          id="paket-order-form"
          onSubmit={pkg.handleOrderSubmit}
          className="mx-auto max-w-4xl space-y-6 rounded-3xl border-2 border-sreang-green/25 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sreang-green">
                Paket Dipilih
              </span>
              <h3 className="font-serif text-xl text-sreang-ink">
                {pkg.selectedPackage.name}
              </h3>
            </div>
            <div className="text-right">
              <div className="text-xs text-sreang-muted">Harga Paket</div>
              <div className="text-xl font-bold text-sreang-green">
                {formatRupiah(pkg.selectedPackage.price)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-sreang-green">
                <Calendar size={16} />
                Waktu Pengambilan
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="pkg-pickup-date"
                    className="mb-1.5 block text-xs font-semibold text-sreang-ink"
                  >
                    Tanggal
                  </label>
                  <input
                    id="pkg-pickup-date"
                    type="date"
                    className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none"
                    value={pkg.pickupDate}
                    onChange={(e) => pkg.setPickupDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="pkg-pickup-time"
                    className="mb-1.5 block text-xs font-semibold text-sreang-ink"
                  >
                    Jam (WIB)
                  </label>
                  <input
                    id="pkg-pickup-time"
                    type="time"
                    className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none"
                    value={pkg.pickupTime}
                    onChange={(e) => pkg.setPickupTime(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold text-sreang-green">
                Catatan Tambahan (Opsional)
              </h4>
              <textarea
                rows={3}
                className="w-full rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none"
                placeholder="Contoh: Isi kartu ucapan atau request pita..."
                value={pkg.notes}
                onChange={(e) => pkg.setNotes(e.target.value)}
              />
            </div>
          </div>

          {/* Kode Promo */}
          <div className="rounded-2xl border border-sreang-yellow bg-sreang-cream/60 p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-sreang-green">
                Kode Promo (Opsional)
              </span>
              {pkg.promos.some((p) => p.isActive) && (
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="text-sreang-muted">Tersedia:</span>
                  {pkg.promos
                    .filter((p) => p.isActive)
                    .map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => pkg.setPromoCodeInput(p.code)}
                        className="cursor-pointer rounded-full bg-sreang-yellow-soft px-2.5 py-0.5 font-semibold text-sreang-green"
                      >
                        {p.code}
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                className="min-w-44 flex-1 rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2 text-sm uppercase text-sreang-ink focus:border-sreang-green focus:outline-none"
                placeholder="Masukkan kode promo"
                value={pkg.promoCodeInput}
                onChange={(e) => pkg.setPromoCodeInput(e.target.value)}
              />
              <button
                type="button"
                onClick={pkg.handleApplyPromo}
                className="cursor-pointer rounded-xl bg-sreang-green px-4 py-2 text-xs font-semibold text-white hover:bg-sreang-green-dark"
              >
                Terapkan
              </button>
              {pkg.appliedPromoCode && (
                <button
                  type="button"
                  onClick={pkg.clearPromo}
                  className="cursor-pointer rounded-xl border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-600"
                >
                  Hapus
                </button>
              )}
            </div>

            {pkg.promoMessage && (
              <p
                className={`mt-2 text-xs font-semibold ${
                  pkg.promoMessage.ok ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {pkg.promoMessage.text}
              </p>
            )}
          </div>

          {pkg.formError && (
            <div className="rounded-xl bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-800">
              {pkg.formError}
            </div>
          )}

          {/* CTA Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-sreang-green px-6 py-5 text-white">
            <div>
              <div className="text-xs text-white/80">
                {pkg.selectedPackage.name} • {pkg.selectedPackage.wrapName}
              </div>
              {pkg.discountAmount > 0 && (
                <div className="mt-0.5 text-xs text-emerald-200">
                  <span className="line-through opacity-80">
                    {formatRupiah(pkg.subtotal)}
                  </span>{' '}
                  • Potongan {pkg.appliedPromo?.code}: -
                  {formatRupiah(pkg.discountAmount)}
                </div>
              )}
              <div className="text-2xl font-bold text-sreang-yellow">
                Total: {formatRupiah(pkg.totalPrice)}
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

          {pkg.lastCreatedOrder && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sreang-mint bg-sreang-mint-soft px-5 py-4">
              <div>
                <strong className="text-sm text-sreang-green">
                  Pesanan {pkg.lastCreatedOrder.order.id} tersimpan di Keranjang!
                </strong>
                <p className="mt-0.5 text-xs text-sreang-muted">
                  WhatsApp Admin telah dibuka. Pantau status pesanan Anda di halaman Keranjang.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to="/keranjang"
                  className="rounded-full bg-sreang-green px-5 py-2 text-xs font-semibold text-white"
                >
                  Lihat Keranjang
                </Link>
                <a
                  href={pkg.lastCreatedOrder.waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-sreang-green px-5 py-2 text-xs font-semibold text-sreang-green"
                >
                  Buka Ulang WhatsApp
                </a>
              </div>
            </div>
          )}
        </form>
      )}

      <OrderConfirmWhatsAppModal
        pendingOrder={pkg.pendingOrder}
        isSaving={pkg.isConfirmingOrder}
        error={pkg.confirmError}
        onConfirmSent={pkg.confirmPendingOrder}
        onCancel={pkg.cancelPendingOrder}
      />
    </div>
  );
}
