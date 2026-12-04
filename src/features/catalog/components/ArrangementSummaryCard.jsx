import { formatRupiah } from '../../../shared/utils/formatters';

export default function ArrangementSummaryCard({
  arrangementSummary,
  totalSelectedStems,
  isMixSelected,
  selectedFlowerItems,
  flowersTotal,
}) {
  if (!arrangementSummary) return null;

  return (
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
  );
}
