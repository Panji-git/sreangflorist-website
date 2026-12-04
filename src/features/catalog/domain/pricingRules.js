import {
  MAX_CUSTOM_BUDGET,
  MIN_CUSTOM_BUDGET,
} from '../../../shared/constants/orderConstants';
import { formatRupiah } from '../../../shared/utils/formatters';

export function buildSelectedFlowerItems(flowers, selectedFlowers) {
  return flowers
    .filter((f) => (selectedFlowers[f.id] || 0) > 0)
    .map((f) => {
      const qty = selectedFlowers[f.id];
      return {
        ...f,
        qty,
        subtotal: qty * f.pricePerStem,
      };
    });
}

export function buildBudgetArrangementSummary({
  parsedBudget,
  hasManualFlowers,
  flowersTotal,
}) {
  if (parsedBudget < MIN_CUSTOM_BUDGET || parsedBudget > MAX_CUSTOM_BUDGET) {
    return {
      exceeded: true,
      floristBudget: 0,
      modeTag: 'CUSTOM BUDGET',
      label: `Nominal budget harus antara ${formatRupiah(MIN_CUSTOM_BUDGET)} – ${formatRupiah(MAX_CUSTOM_BUDGET)}.`,
      text: `Nominal budget harus antara ${formatRupiah(MIN_CUSTOM_BUDGET)} – ${formatRupiah(MAX_CUSTOM_BUDGET)}.`,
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

  const floristBudget = Math.max(0, parsedBudget - flowersTotal);
  return {
    exceeded: false,
    floristBudget,
    modeTag: 'CUSTOM BUDGET',
    label: 'Dipercayakan ke florist (menyesuaikan sisa budget)',
    text: `Dipercayakan ke florist (sisa budget) — Senilai ${formatRupiah(floristBudget)}`,
  };
}

export function buildStandardArrangementSummary({
  selectedSize,
  hasManualFlowers,
  flowersTotal,
  totalSelectedStems,
}) {
  const { minStems, maxStems, label, priceDelta } = selectedSize;
  const floristBudget = Math.max(0, priceDelta - flowersTotal);
  const modeTag = `SIZE ${label}`;

  if (!hasManualFlowers) {
    const rangeText = maxStems
      ? `${minStems}–${maxStems} tangkai`
      : `${minStems}+ tangkai`;
    return {
      exceeded: false,
      floristBudget: priceDelta,
      modeTag,
      label: `Seluruh isi (${rangeText}) dipercayakan ke florist`,
      text: `Seluruh isi (${rangeText}) dipercayakan ke florist — Senilai ${formatRupiah(priceDelta)}`,
    };
  }

  if (maxStems !== null && totalSelectedStems > maxStems) {
    const msg = `Jumlah tangkai pilihan (${totalSelectedStems} tangkai) melebihi kapasitas Size ${label} (${minStems}–${maxStems} tangkai). Silakan naikkan ukuran atau kurangi tangkai.`;
    return { exceeded: true, floristBudget: 0, modeTag, label: msg, text: msg };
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
}

export function validateOrderPricing({
  pricingMode,
  arrangementSummary,
  hasManualFlowers,
  flowersTotal,
  selectedSize,
  parsedBudget,
}) {
  if (pricingMode === 'standard') {
    if (arrangementSummary?.exceeded) return arrangementSummary.text;
    if (hasManualFlowers && flowersTotal > selectedSize.priceDelta) {
      return `Total harga bunga (${formatRupiah(flowersTotal)}) melebihi harga Size ${selectedSize.label} (${formatRupiah(selectedSize.priceDelta)}). Silakan kurangi tangkai, pilih ukuran yang lebih besar, atau pilih Sesuaikan Budget.`;
    }
    return '';
  }

  if (parsedBudget < MIN_CUSTOM_BUDGET) {
    return `Nominal Sesuaikan Budget minimal ${formatRupiah(MIN_CUSTOM_BUDGET)}.`;
  }
  if (parsedBudget > MAX_CUSTOM_BUDGET) {
    return `Nominal Sesuaikan Budget maksimal ${formatRupiah(MAX_CUSTOM_BUDGET)}.`;
  }
  if (hasManualFlowers && parsedBudget < flowersTotal) {
    return `Budget kustom (${formatRupiah(parsedBudget)}) harus lebih besar atau sama dengan total harga bunga yang dipilih (${formatRupiah(flowersTotal)}).`;
  }
  return '';
}

export function calculatePromoDiscount(promo, subtotal) {
  if (!promo || subtotal < (promo.minOrder || 0)) return 0;
  if (promo.discountType === 'percent') {
    return Math.round((subtotal * promo.discountValue) / 100);
  }
  return Math.min(subtotal, promo.discountValue);
}
