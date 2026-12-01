export const WEEKLY_SALES_SEED = [
  { day: 'Sen', amount: 320000, orders: 4 },
  { day: 'Sel', amount: 450000, orders: 5 },
  { day: 'Rab', amount: 280000, orders: 3 },
  { day: 'Kam', amount: 520000, orders: 6 },
  { day: 'Jum', amount: 610000, orders: 7 },
  { day: 'Sab', amount: 890000, orders: 10 },
  { day: 'Min', amount: 740000, orders: 8 },
];

export const STATUS_CHART_COLORS = {
  'Menunggu Konfirmasi': '#f2c230',
  Diproses: '#60a5fa',
  'Siap Diambil': '#86c8b0',
  Selesai: '#34d399',
  Dibatalkan: '#f87171',
};

export function calculateRevenueAndAverage(orders) {
  const valid = orders.filter((o) => o.status !== 'Dibatalkan');
  const totalRevenue = valid.reduce(
    (acc, item) => acc + Number(item.totalPrice || 0),
    0
  );
  const averageOrderValue =
    valid.length > 0 ? Math.round(totalRevenue / valid.length) : 0;
  return { totalRevenue, averageOrderValue };
}

export function buildTopModels(orders, bouquetModels) {
  const counts = new Map();
  orders.forEach((o) => {
    counts.set(o.modelName, (counts.get(o.modelName) || 0) + 1);
  });
  const list = bouquetModels
    .map((m) => ({ name: m.name, count: counts.get(m.name) || 0 }))
    .sort((a, b) => b.count - a.count);
  const maxCount = Math.max(1, ...list.map((i) => i.count));
  return list.slice(0, 5).map((item) => ({
    ...item,
    pct: Math.round((item.count / maxCount) * 100),
  }));
}

export function buildStatusBreakdown(orders) {
  const total = Math.max(1, orders.length);
  const counts = new Map();
  orders.forEach((o) => {
    counts.set(o.status, (counts.get(o.status) || 0) + 1);
  });
  return Array.from(counts.entries()).map(([status, count]) => ({
    status,
    count,
    pct: Math.round((count / total) * 100),
    color: STATUS_CHART_COLORS[status] || '#86c8b0',
  }));
}

export function buildDonutSegments(statusBreakdown, radius = 44) {
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  return statusBreakdown.map((item) => {
    const length = (item.pct / 100) * circumference;
    const seg = {
      ...item,
      dashArray: `${length} ${circumference - length}`,
      dashOffset: -offset,
    };
    offset += length;
    return seg;
  });
}

export function buildPricingSplit(orders) {
  const standard = orders.filter((o) => o.pricingMode !== 'budget').length;
  const budget = orders.filter((o) => o.pricingMode === 'budget').length;
  const total = Math.max(1, standard + budget);
  return {
    standard,
    budget,
    standardPct: Math.round((standard / total) * 100),
    budgetPct: Math.round((budget / total) * 100),
  };
}

export function aggregateCustomerStats(orders) {
  const map = new Map();
  orders.forEach((o) => {
    const key = o.customerPhone || o.customerName;
    const existing = map.get(key) || { totalOrders: 0, totalSpent: 0 };
    existing.totalOrders += 1;
    existing.totalSpent += Number(o.totalPrice || 0);
    map.set(key, existing);
  });
  return map;
}
