const WEEK_DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function buildWeeklySales(orders) {
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setHours(0, 0, 0, 0);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const buckets = WEEK_DAYS.map((day) => ({ day, amount: 0, orders: 0 }));
  orders
    .filter((o) => o.status !== 'Dibatalkan')
    .forEach((o) => {
      const date = o.createdAt ? new Date(o.createdAt) : null;
      if (!date || Number.isNaN(date.getTime()) || date < sevenDaysAgo) return;
      const jsDay = date.getDay(); // 0=Min, 1=Sen .. 6=Sab
      const idx = jsDay === 0 ? 6 : jsDay - 1;
      buckets[idx].amount += Number(o.totalPrice || 0);
      buckets[idx].orders += 1;
    });
  return buckets;
}

export function calculateWeeklyGrowth(orders) {
  const now = new Date();
  const startCurrent = new Date(now);
  startCurrent.setHours(0, 0, 0, 0);
  startCurrent.setDate(startCurrent.getDate() - 6);

  const startPrev = new Date(startCurrent);
  startPrev.setDate(startPrev.getDate() - 7);

  let currentTotal = 0;
  let prevTotal = 0;

  orders
    .filter((o) => o.status !== 'Dibatalkan')
    .forEach((o) => {
      const date = o.createdAt ? new Date(o.createdAt) : null;
      if (!date || Number.isNaN(date.getTime())) return;
      const amount = Number(o.totalPrice || 0);
      if (date >= startCurrent) {
        currentTotal += amount;
      } else if (date >= startPrev && date < startCurrent) {
        prevTotal += amount;
      }
    });

  if (prevTotal === 0) {
    if (currentTotal === 0) {
      return { pct: 0, label: '0% vs minggu lalu', trend: 'neutral' };
    }
    return { pct: 100, label: '+100% vs minggu lalu', trend: 'up' };
  }

  const pct = Math.round(((currentTotal - prevTotal) / prevTotal) * 100);
  const prefix = pct > 0 ? '+' : '';
  return {
    pct,
    label: `${prefix}${pct}% vs minggu lalu`,
    trend: pct > 0 ? 'up' : pct < 0 ? 'down' : 'neutral',
  };
}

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

export function buildTopPackages(orders, packages = []) {
  const validOrders = orders.filter((o) => o.status !== 'Dibatalkan');
  const list = packages
    .map((pkg) => {
      const pkgFlowers = Array.isArray(pkg.jenisBunga)
        ? pkg.jenisBunga
        : ['Mix Bebas'];
      const count = validOrders.filter((o) => {
        const orderStyle = o.style || o.modelName;
        const orderWrap = o.wrap || o.wrapName;
        const orderSize = o.size || o.sizeId;
        const orderFlowers = Array.isArray(o.jenis_bunga)
          ? o.jenis_bunga
          : [o.flowersSummary || 'Mix Bebas'];
        return (
          orderStyle === pkg.style &&
          orderWrap === pkg.wrapName &&
          orderSize === pkg.sizeTier &&
          pkgFlowers.every((b) => orderFlowers.includes(b))
        );
      }).length;
      return { name: pkg.name, count };
    })
    .sort((a, b) => b.count - a.count);

  const top = list.slice(0, 5);
  const maxCount = Math.max(1, ...top.map((i) => i.count));
  return top.map((item) => ({
    ...item,
    pct: item.count > 0 ? Math.round((item.count / maxCount) * 100) : 0,
  }));
}

export function buildTopFlowers(orders, flowers = []) {
  const counts = new Map();
  orders
    .filter((o) => o.status !== 'Dibatalkan')
    .forEach((o) => {
      const list = Array.isArray(o.jenis_bunga)
        ? o.jenis_bunga
        : String(o.flowersSummary || 'Mix Bebas')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      list.forEach((name) => {
        counts.set(name, (counts.get(name) || 0) + 1);
      });
    });

  const flowerNames =
    flowers.length > 0
      ? flowers.map((f) => f.name)
      : Array.from(counts.keys());

  const list = Array.from(new Set([...flowerNames, ...counts.keys()]))
    .map((name) => ({ name, count: counts.get(name) || 0 }))
    .sort((a, b) => b.count - a.count);

  const top = list.slice(0, 5);
  const maxCount = Math.max(1, ...top.map((i) => i.count));
  return top.map((item) => ({
    ...item,
    pct: item.count > 0 ? Math.round((item.count / maxCount) * 100) : 0,
  }));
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
