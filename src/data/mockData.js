export const ADMIN_WHATSAPP = '6287778285383';

export const STORE_INFO = {
  name: 'Sreang Florist',
  tagline: 'Simple, sweet, special',
  address: 'Jl. Kabupaten, Kabupaten Pamekasan, Madura',
  hours: 'Setiap Hari, 08.00 – 21.00 WIB',
  whatsappDisplay: '087778285383',
  instagramHandle: '@sreang.florist',
  instagramUrl: 'https://www.instagram.com/sreang.florist/',
  tiktokHandle: '@sreang.florist',
  tiktokUrl: 'https://www.tiktok.com/@sreang.florist',
};

export const BOUQUET_MODELS = [
  {
    id: 'cone-style',
    name: 'Cone Style',
    category: 'Kustom & Klasik',
    basePrice: 45000,
    description: 'Rangkaian mengerucut elegan yang menonjolkan tinggi dan siluet bunga utama.',
    imageUrl: '',
    accentColor: '#F4A6B8',
    petalColor: '#E15B7E',
    popular: true,
  },
  {
    id: 'round-style',
    name: 'Round Style',
    category: 'Kustom & Klasik',
    basePrice: 55000,
    description: 'Bentuk bulat simetris penuh kelopak, manis untuk wisuda, ulang tahun, dan anniversary.',
    imageUrl: '',
    accentColor: '#FDE08D',
    petalColor: '#F59E0B',
    popular: true,
  },
  {
    id: 'tulip-harmony',
    name: 'Tulip Harmony',
    category: 'Buket Bunga',
    basePrice: 75000,
    description: 'Paduan tulip pastel lembut dengan dedaunan eucalyptus segar yang menenangkan.',
    imageUrl: '',
    accentColor: '#FBCFE8',
    petalColor: '#DB2777',
    popular: false,
  },
  {
    id: 'crimson-romance',
    name: 'Crimson Romance',
    category: 'Buket Bunga',
    basePrice: 85000,
    description: 'Mawar merah pilihan dengan aksen baby breath putih untuk momen spesial.',
    imageUrl: '',
    accentColor: '#FECDD3',
    petalColor: '#BC2040',
    popular: true,
  },
  {
    id: 'sunshine-bloom',
    name: 'Sunshine Bloom',
    category: 'Buket Bunga',
    basePrice: 65000,
    description: 'Bunga matahari cerah berpadu aster kuning yang membawa energi hangat.',
    imageUrl: '',
    accentColor: '#FEF08A',
    petalColor: '#EAB308',
    popular: false,
  },
  {
    id: 'pastel-garden',
    name: 'Pastel Garden',
    category: 'Buket Bunga',
    basePrice: 70000,
    description: 'Kombinasi mawar peach, krisan putih, dan chamomile yang lembut.',
    imageUrl: '',
    accentColor: '#FED7AA',
    petalColor: '#EA580C',
    popular: false,
  },
];

export const WRAP_OPTIONS = [
  {
    id: 'cellophane-transparan',
    name: 'Cellophane Transparan',
    priceDelta: 5000,
    imageUrl: '',
    swatch: '#F1F5F9',
    border: '#CBD5E1',
    note: 'Tampilan bersih & modern',
  },
  {
    id: 'cellophane-putih',
    name: 'Cellophane Putih',
    priceDelta: 8000,
    imageUrl: '',
    swatch: '#FFFFFF',
    border: '#D1D5DB',
    note: 'Kesan suci & minimalis',
  },
  {
    id: 'cellophane-pink',
    name: 'Cellophane Pink',
    priceDelta: 8000,
    imageUrl: '',
    swatch: '#FCE7F3',
    border: '#F472B6',
    note: 'Nuansa romantis & lembut',
  },
  {
    id: 'kertas-coklat',
    name: 'Kertas Coklat',
    priceDelta: 10000,
    imageUrl: '',
    swatch: '#D6B898',
    border: '#9C7A54',
    note: 'Gaya rustic aesthetic',
  },
];

export const FLOWER_OPTIONS = [
  { id: 'mix-bebas', name: 'Mix Bebas', pricePerStem: 0, color: '#F4A6B8', isMix: true },
  { id: 'mawar-merah', name: 'Mawar Merah', pricePerStem: 6000, color: '#BC2040' },
  { id: 'mawar-putih', name: 'Mawar Putih', pricePerStem: 6000, color: '#F8FAFC' },
  { id: 'garbera-putih', name: 'Garbera Putih', pricePerStem: 6000, color: '#F1F5F9' },
  { id: 'garbera-pink', name: 'Garbera Pink', pricePerStem: 6000, color: '#F472B6' },
  { id: 'garbera-merah', name: 'Garbera Merah', pricePerStem: 6000, color: '#DC2626' },
  { id: 'bunga-matahari', name: 'Bunga Matahari', pricePerStem: 20000, color: '#FACC15' },
  { id: 'aster-putih', name: 'Aster Putih', pricePerStem: 5000, color: '#F8FAFC' },
  { id: 'aster-pink', name: 'Aster Pink', pricePerStem: 5000, color: '#F9A8D4' },
  { id: 'aster-kuning', name: 'Aster Kuning', pricePerStem: 5000, color: '#FDE047' },
  { id: 'aster-merah', name: 'Aster Merah', pricePerStem: 5000, color: '#EF4444' },
  { id: 'aster-biru', name: 'Aster Biru', pricePerStem: 10000, color: '#3B82F6' },
  { id: 'pom-putih', name: 'Pom Putih', pricePerStem: 5000, color: '#F8FAFC' },
  { id: 'pom-pink', name: 'Pom Pink', pricePerStem: 5000, color: '#F472B6' },
  { id: 'pom-hijau', name: 'Pom Hijau', pricePerStem: 5000, color: '#4ADE80' },
  { id: 'pikok-putih', name: 'Pikok Putih', pricePerStem: 5000, color: '#F1F5F9' },
  { id: 'pikok-ungu', name: 'Pikok Ungu', pricePerStem: 5000, color: '#A855F7' },
];

export const SIZE_OPTIONS = [
  {
    id: 'S',
    label: 'S',
    name: 'Small',
    priceDelta: 30000,
    minStems: 3,
    maxStems: 5,
    detail: '3–5 tangkai • Ringkas & manis',
  },
  {
    id: 'M',
    label: 'M',
    name: 'Medium',
    priceDelta: 50000,
    minStems: 7,
    maxStems: 10,
    detail: '7–10 tangkai • Favorit hadiah',
  },
  {
    id: 'L',
    label: 'L',
    name: 'Large',
    priceDelta: 100000,
    minStems: 12,
    maxStems: 15,
    detail: '12–15 tangkai • Megah & penuh',
  },
  {
    id: 'XL',
    label: 'XL',
    name: 'Extra Large',
    priceDelta: 150000,
    minStems: 20,
    maxStems: null,
    detail: '20+ tangkai • Spesial premium',
  },
];

export const ORDER_STATUSES = [
  'Menunggu Konfirmasi',
  'Diproses',
  'Siap Diambil',
  'Selesai',
  'Dibatalkan',
];

export const INITIAL_PROMOS = [
  {
    id: 'promo-1',
    code: 'SREANG10',
    title: 'Diskon 10% Spesial Pelanggan',
    description: 'Potongan 10% untuk semua model buket tanpa minimal order.',
    discountType: 'percent',
    discountValue: 10,
    minOrder: 0,
    isActive: true,
  },
  {
    id: 'promo-2',
    code: 'WISUDA15K',
    title: 'Potongan Rp 15.000 Momen Wisuda',
    description: 'Berlaku untuk total pesanan minimal Rp 75.000.',
    discountType: 'nominal',
    discountValue: 15000,
    minOrder: 75000,
    isActive: true,
  },
];

export const ACTIVE_ORDER_STATUSES = [
  'Menunggu Konfirmasi',
  'Diproses',
  'Siap Diambil',
];

export const HISTORY_ORDER_STATUSES = ['Selesai', 'Dibatalkan'];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-2026-001',
    customerName: 'Nadia Saraswati',
    customerPhone: '081234567890',
    modelId: 'cone-style',
    modelName: 'Cone Style',
    wrapId: 'kertas-coklat',
    wrapName: 'Kertas Coklat',
    pricingMode: 'standard',
    sizeId: 'L',
    sizeLabel: 'Size L',
    customBudget: null,
    totalPrice: 100000,
    pickupDate: '2026-12-01',
    pickupTime: '09:00',
    notes: 'Kartu ucapan: Selamat wisuda ya, semoga sukses selalu!',
    status: 'Menunggu Konfirmasi',
    createdAt: '2026-11-30T10:15:00',
  },
  {
    id: 'ORD-2026-002',
    customerName: 'Nadia Saraswati',
    customerPhone: '081234567890',
    modelId: 'round-style',
    modelName: 'Round Style',
    wrapId: 'cellophane-pink',
    wrapName: 'Cellophane Pink',
    pricingMode: 'standard',
    sizeId: 'M',
    sizeLabel: 'Size M',
    customBudget: null,
    totalPrice: 83000,
    pickupDate: '2026-12-02',
    pickupTime: '14:30',
    notes: 'Tambahkan pita warna krem jika tersedia.',
    status: 'Diproses',
    createdAt: '2026-11-30T11:40:00',
  },
  {
    id: 'ORD-2026-003',
    customerName: 'Raka Pratama',
    customerPhone: '085678912345',
    modelId: 'crimson-romance',
    modelName: 'Crimson Romance',
    wrapId: 'cellophane-putih',
    wrapName: 'Cellophane Putih',
    pricingMode: 'budget',
    sizeId: null,
    sizeLabel: 'Custom Budget',
    customBudget: 150000,
    totalPrice: 150000,
    pickupDate: '2026-11-30',
    pickupTime: '17:00',
    notes: 'Untuk anniversary ke-2, minta mawar merah yang paling segar.',
    status: 'Siap Diambil',
    createdAt: '2026-11-29T16:00:00',
  },
  {
    id: 'ORD-2026-004',
    customerName: 'Aulia Putri',
    customerPhone: '082198765432',
    modelId: 'tulip-harmony',
    modelName: 'Tulip Harmony',
    wrapId: 'cellophane-transparan',
    wrapName: 'Cellophane Transparan',
    pricingMode: 'standard',
    sizeId: 'M',
    sizeLabel: 'Size M',
    customBudget: null,
    totalPrice: 100000,
    pickupDate: '2026-11-25',
    pickupTime: '10:00',
    notes: 'Kartu ucapan: Happy Birthday Ibu!',
    status: 'Selesai',
    createdAt: '2026-11-24T09:20:00',
  },
  {
    id: 'ORD-2026-005',
    customerName: 'Dimas Wijaya',
    customerPhone: '087712345678',
    modelId: 'sunshine-bloom',
    modelName: 'Sunshine Bloom',
    wrapId: 'kertas-coklat',
    wrapName: 'Kertas Coklat',
    pricingMode: 'budget',
    sizeId: null,
    sizeLabel: 'Custom Budget',
    customBudget: 50000,
    totalPrice: 50000,
    pickupDate: '2026-11-22',
    pickupTime: '13:00',
    notes: 'Acara ditunda.',
    status: 'Dibatalkan',
    createdAt: '2026-11-21T15:10:00',
  },
  {
    id: 'ORD-2026-006',
    customerName: 'Nadia Saraswati',
    customerPhone: '081234567890',
    modelId: 'pastel-garden',
    modelName: 'Pastel Garden',
    wrapId: 'cellophane-putih',
    wrapName: 'Cellophane Putih',
    pricingMode: 'standard',
    sizeId: 'L',
    sizeLabel: 'Size L',
    customBudget: null,
    totalPrice: 123000,
    pickupDate: '2026-11-20',
    pickupTime: '11:00',
    notes: 'Terima kasih banyak!',
    status: 'Selesai',
    createdAt: '2026-11-19T14:05:00',
  },
];

export const MOCK_USERS = [
  {
    id: 'cust-1',
    username: 'Nadia Saraswati',
    email: 'nadia@example.com',
    phone: '081234567890',
    password: 'password123',
    role: 'customer',
    initials: 'NS',
  },
  {
    id: 'admin-1',
    username: 'Admin Sreang',
    email: 'admin@sreangflorist.com',
    phone: '081234567890',
    password: 'admin123',
    role: 'admin',
    initials: 'AS',
  },
];

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export function formatThousandID(value) {
  if (value === '' || value === null || value === undefined) return '';
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return '';
  return new Intl.NumberFormat('id-ID').format(Number(digits));
}

export function parseDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function formatDateIndo(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
