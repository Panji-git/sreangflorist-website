import { Check, Minus, Plus } from 'lucide-react';
import { formatRupiah } from '../../../shared/utils/formatters';

const LIGHT_SWATCHES = new Set(['#F8FAFC', '#F1F5F9', '#FDE047', '#FACC15']);

export default function FlowerSelector({
  flowers,
  selectedFlowers,
  isMixSelected,
  flowersTotal,
  selectedFlowerCount,
  onToggleFlower,
  onChangeQty,
}) {
  return (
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
        {!isMixSelected && selectedFlowerCount > 0 && (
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
                onClick={() => onToggleFlower(flower.id)}
                onKeyDown={(e) => {
                  if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onToggleFlower(flower.id);
                  }
                }}
                className={`flex flex-1 flex-col items-center justify-between gap-2.5 rounded-2xl bg-white p-3.5 text-center transition ${
                  isDisabled
                    ? 'cursor-not-allowed border border-slate-200 bg-slate-100/80 opacity-45'
                    : isSelected
                      ? 'cursor-pointer border-2 border-sreang-green bg-sreang-mint-soft/30 shadow-md'
                      : 'cursor-pointer border border-sreang-yellow shadow-sm hover:-translate-y-0.5 hover:shadow-md'
                }`}
              >
                <div className="flex w-full flex-col items-center">
                  <div className="relative mb-2.5 grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-xl bg-sreang-cream">
                    {flower.imageUrl ? (
                      <img
                        src={flower.imageUrl}
                        alt={flower.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span
                        className="grid h-14 w-14 place-items-center rounded-full border border-slate-200 shadow-xs"
                        style={{ backgroundColor: flower.color }}
                      >
                        {isSelected && (
                          <Check
                            size={18}
                            className={
                              LIGHT_SWATCHES.has(flower.color)
                                ? 'text-sreang-green'
                                : 'text-white'
                            }
                          />
                        )}
                      </span>
                    )}
                    {isSelected && (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-sreang-green px-2 py-0.5 text-[10px] font-semibold text-white">
                        <Check size={11} />
                        Dipilih
                      </span>
                    )}
                  </div>
                  <span className="font-serif text-sm font-semibold text-sreang-green">
                    {flower.name}
                  </span>
                  <span className="mt-0.5 text-xs font-bold text-sreang-ink/80">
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
                      onClick={() => onChangeQty(flower.id, -1)}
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
                      onClick={() => onChangeQty(flower.id, 1)}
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
  );
}
