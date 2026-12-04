/**
 * Mapping paket jadi ("Buket Bunga") ke struktur seragam "Kustom Buket".
 * Nilai `style`, `wrap`, `size`, dan `jenis_bunga` disamakan persis dengan
 * opsi pada form Kustom Buket agar siap untuk analisis data mining.
 */
export const READY_PACKAGE_TO_CUSTOM_MAP = {
  'pkg-cone-cello': {
    style: 'Cone Style',
    modelId: 'cone-style',
    wrap: 'Cellophane Transparan',
    wrapId: 'cellophane-transparan',
    size: 'M',
    jenis_bunga: ['Mix Bebas'],
  },
  'pkg-cone-paper': {
    style: 'Cone Style',
    modelId: 'cone-style',
    wrap: 'Kertas Coklat',
    wrapId: 'kertas-coklat',
    size: 'M',
    jenis_bunga: ['Mix Bebas'],
  },
  'pkg-cone-jumbo-cello': {
    style: 'Cone Style',
    modelId: 'cone-style',
    wrap: 'Cellophane Transparan',
    wrapId: 'cellophane-transparan',
    size: 'L',
    jenis_bunga: ['Mix Bebas'],
  },
  'pkg-cone-jumbo-paper': {
    style: 'Cone Style',
    modelId: 'cone-style',
    wrap: 'Kertas Coklat',
    wrapId: 'kertas-coklat',
    size: 'L',
    jenis_bunga: ['Mix Bebas'],
  },
  'pkg-round-mix': {
    style: 'Round Style',
    modelId: 'round-style',
    wrap: 'Cellophane Transparan',
    wrapId: 'cellophane-transparan',
    size: 'L',
    jenis_bunga: ['Mix Bebas'],
  },
  'pkg-round-red-roses': {
    style: 'Round Style',
    modelId: 'round-style',
    wrap: 'Cellophane Putih',
    wrapId: 'cellophane-putih',
    size: 'XL',
    jenis_bunga: ['Mawar Merah'],
  },
  'pkg-round-white-roses': {
    style: 'Round Style',
    modelId: 'round-style',
    wrap: 'Cellophane Putih',
    wrapId: 'cellophane-putih',
    size: 'XL',
    jenis_bunga: ['Mawar Putih'],
  },
  'pkg-thumbelina': {
    style: 'Thumbelina',
    modelId: 'thumbelina',
    wrap: 'Cellophane Transparan',
    wrapId: 'cellophane-transparan',
    size: 'XL',
    jenis_bunga: ['Mix Bebas'],
  },
};

const NAME_FALLBACK_MAP = {
  'cone style wrap cello': READY_PACKAGE_TO_CUSTOM_MAP['pkg-cone-cello'],
  'cone style wrap paper': READY_PACKAGE_TO_CUSTOM_MAP['pkg-cone-paper'],
  'cone style jumbo wrap cello': READY_PACKAGE_TO_CUSTOM_MAP['pkg-cone-jumbo-cello'],
  'cone style jumbo wrap paper': READY_PACKAGE_TO_CUSTOM_MAP['pkg-cone-jumbo-paper'],
  'round style mix': READY_PACKAGE_TO_CUSTOM_MAP['pkg-round-mix'],
  'round style red roses': READY_PACKAGE_TO_CUSTOM_MAP['pkg-round-red-roses'],
  'round style white roses': READY_PACKAGE_TO_CUSTOM_MAP['pkg-round-white-roses'],
  thumbelina: READY_PACKAGE_TO_CUSTOM_MAP['pkg-thumbelina'],
};

/**
 * Mengembalikan hasil pemecahan paket jadi ke field Kustom Buket.
 */
export function resolvePackageMapping(pkg) {
  if (!pkg) {
    return {
      style: 'Cone Style',
      modelId: 'cone-style',
      wrap: 'Cellophane Transparan',
      wrapId: 'cellophane-transparan',
      size: 'M',
      jenis_bunga: ['Mix Bebas'],
    };
  }

  if (pkg.style && pkg.wrapName && (pkg.sizeTier || pkg.size_tier)) {
    const flowers = pkg.jenisBunga || pkg.jenis_bunga;
    return {
      style: pkg.style,
      modelId: pkg.style.toLowerCase().replace(/\s+/g, '-'),
      wrap: pkg.wrapName || pkg.wrap_name,
      wrapId: (pkg.wrapName || pkg.wrap_name).toLowerCase().replace(/\s+/g, '-'),
      size: pkg.sizeTier || pkg.size_tier,
      jenis_bunga: Array.isArray(flowers) && flowers.length > 0 ? flowers : ['Mix Bebas'],
    };
  }

  const byId = READY_PACKAGE_TO_CUSTOM_MAP[pkg.id];
  if (byId) return byId;

  const byName = NAME_FALLBACK_MAP[(pkg.name || '').trim().toLowerCase()];
  if (byName) return byName;

  return {
    style: pkg.name || 'Cone Style',
    modelId: pkg.id || 'cone-style',
    wrap: pkg.wrapName || 'Cellophane Transparan',
    wrapId: 'cellophane-transparan',
    size: 'M',
    jenis_bunga: ['Mix Bebas'],
  };
}

/**
 * Membangun payload pesanan yang 100% seragam untuk Kustom Buket & Paket Jadi.
 * Paket jadi tidak lagi menyimpan nama paket jadi sebagai data produk utama.
 */
export function buildUniformOrderPayload({
  customerName,
  customerPhone,
  style,
  modelId,
  wrap,
  wrapId,
  size,
  jenis_bunga,
  selectedFlowers = [],
  pricingMode = 'standard',
  customBudget = null,
  arrangementNote = null,
  subtotal,
  promoCode = null,
  discountAmount = 0,
  totalPrice,
  pickupDate,
  pickupTime,
  notes = '',
}) {
  const flowerNames =
    Array.isArray(jenis_bunga) && jenis_bunga.length > 0
      ? jenis_bunga
      : ['Mix Bebas'];

  return {
    customerName,
    customerPhone,
    // Field seragam untuk backend & data mining
    style,
    wrap,
    size: pricingMode === 'budget' ? null : size,
    jenis_bunga: flowerNames,
    // Field kompatibilitas UI & WhatsApp
    modelId,
    modelName: style,
    wrapId,
    wrapName: wrap,
    selectedFlowers,
    flowersSummary: flowerNames.join(', '),
    arrangementNote,
    pricingMode,
    sizeId: pricingMode === 'budget' ? null : size,
    sizeLabel: pricingMode === 'budget' ? 'Custom Budget' : `Size ${size}`,
    customBudget: pricingMode === 'budget' ? customBudget : null,
    subtotal,
    promoCode,
    discountAmount,
    totalPrice,
    pickupDate,
    pickupTime,
    notes,
  };
}
