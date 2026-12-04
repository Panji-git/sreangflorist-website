import { formatDateIndo, formatRupiah } from '../../../shared/utils/formatters';

export default function OrderSummaryCard({
  selectedModel,
  selectedWrap,
  isMixSelected,
  selectedFlowerItems,
  arrangementSummary,
  pricingMode,
  selectedSize,
  parsedBudget,
  pickupDate,
  pickupTime,
  notes,
  appliedPromo,
  discountAmount,
  subtotal,
  totalPrice,
}) {
  return (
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
              <span className="text-sreang-muted">Kode Promo Diterapkan</span>
              <span className="rounded-full bg-sreang-yellow-soft px-3 py-0.5 text-xs font-bold text-sreang-green">
                {appliedPromo?.code} ({appliedPromo?.title})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sreang-muted">Harga Sebelum Potongan</span>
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
  );
}
