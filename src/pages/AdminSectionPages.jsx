import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, TrendingUp } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  ACTIVE_ORDER_STATUSES,
  ADMIN_WHATSAPP,
  BOUQUET_MODELS,
  STORE_INFO,
  WRAP_OPTIONS,
  formatRupiah,
} from '../data/mockData';
import OrderStatusBadge from '../components/OrderStatusBadge';

const WEEKLY_SALES = [
  { day: 'Sen', amount: 320000, orders: 4 },
  { day: 'Sel', amount: 450000, orders: 5 },
  { day: 'Rab', amount: 280000, orders: 3 },
  { day: 'Kam', amount: 520000, orders: 6 },
  { day: 'Jum', amount: 610000, orders: 7 },
  { day: 'Sab', amount: 890000, orders: 10 },
  { day: 'Min', amount: 740000, orders: 8 },
];

const STATUS_CHART_COLORS = {
  'Menunggu Konfirmasi': '#f2c230',
  Diproses: '#60a5fa',
  'Siap Diambil': '#86c8b0',
  Selesai: '#34d399',
  Dibatalkan: '#f87171',
};

export function AdminDashboardPage() {
  const { orders } = useApp();

  const activeCount = useMemo(
    () => orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
    [orders]
  );

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Dibatalkan')
        .reduce((acc, item) => acc + Number(item.totalPrice || 0), 0),
    [orders]
  );

  const averageOrderValue = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'Dibatalkan');
    if (valid.length === 0) return 0;
    return Math.round(totalRevenue / valid.length);
  }, [orders, totalRevenue]);

  const weeklyTotal = useMemo(
    () => WEEKLY_SALES.reduce((sum, d) => sum + d.amount, 0),
    []
  );

  const maxWeeklyAmount = useMemo(
    () => Math.max(...WEEKLY_SALES.map((d) => d.amount)),
    []
  );

  const topModels = useMemo(() => {
    const counts = new Map();
    orders.forEach((o) => {
      counts.set(o.modelName, (counts.get(o.modelName) || 0) + 1);
    });
    const list = BOUQUET_MODELS.map((m) => ({
      name: m.name,
      count: counts.get(m.name) || 0,
    })).sort((a, b) => b.count - a.count);
    const maxCount = Math.max(1, ...list.map((i) => i.count));
    return list.slice(0, 5).map((item) => ({
      ...item,
      pct: Math.round((item.count / maxCount) * 100),
    }));
  }, [orders]);

  const statusBreakdown = useMemo(() => {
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
  }, [orders]);

  const pricingSplit = useMemo(() => {
    const standard = orders.filter((o) => o.pricingMode !== 'budget').length;
    const budget = orders.filter((o) => o.pricingMode === 'budget').length;
    const total = Math.max(1, standard + budget);
    return {
      standard,
      budget,
      standardPct: Math.round((standard / total) * 100),
      budgetPct: Math.round((budget / total) * 100),
    };
  }, [orders]);

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  const donutSegments = useMemo(() => {
    const radius = 44;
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
  }, [statusBreakdown]);

  return (
    <section className="py-2">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Ringkasan penjualan, grafik performa, dan statistik pesanan
          </p>
        </div>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
        >
          Kelola Pesanan
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* 3 KPI Cards */}
      <div className="admin-cards">
        <div className="admin-card admin-card--mint">
          <span>Pesanan aktif</span>
          <strong>{activeCount}</strong>
        </div>
        <div className="admin-card">
          <span>Total pendapatan</span>
          <strong>{formatRupiah(totalRevenue)}</strong>
        </div>
        <div className="admin-card">
          <span>Rata-rata per pesanan</span>
          <strong>{formatRupiah(averageOrderValue)}</strong>
        </div>
      </div>

      {/* Row 1 Charts: Penjualan Mingguan + Status Pesanan */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
        {/* Bar Chart Penjualan Mingguan */}
        <div className="admin-panel">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                Grafik Penjualan 7 Hari Terakhir
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                Total minggu ini:{' '}
                <strong className="text-[var(--sb-highlight)]">
                  {formatRupiah(weeklyTotal)}
                </strong>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#86c8b0]/20 px-3 py-1 text-xs font-semibold text-[#86c8b0]">
              <TrendingUp size={13} />
              +18% vs minggu lalu
            </span>
          </div>

          <div className="grid h-48 grid-cols-7 items-end gap-2.5 pt-4">
            {WEEKLY_SALES.map((item) => {
              const heightPct = Math.max(
                14,
                Math.round((item.amount / maxWeeklyAmount) * 100)
              );
              const isPeak = item.amount === maxWeeklyAmount;
              return (
                <div
                  key={item.day}
                  className="group flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-[10px] font-semibold text-[var(--ink-muted)] opacity-0 transition group-hover:opacity-100">
                    {Math.round(item.amount / 1000)}rb
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      title={`${item.day}: ${formatRupiah(item.amount)} (${item.orders} pesanan)`}
                      className={`w-full rounded-t-xl transition-all duration-300 ${
                        isPeak
                          ? 'bg-[#f2c230]'
                          : 'bg-[#86c8b0]/85 group-hover:bg-[#86c8b0]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Donut Chart Status Pesanan */}
        <div className="admin-panel flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--ink)]">
              Distribusi Status Pesanan
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              Komposisi dari {orders.length} total pesanan
            </p>
          </div>

          <div className="my-4 flex flex-wrap items-center justify-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="44"
                  fill="none"
                  stroke="var(--line)"
                  strokeWidth="14"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.status}
                    cx="56"
                    cy="56"
                    r="44"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="14"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-[var(--ink)]">
                  {orders.length}
                </span>
                <span className="text-[10px] text-[var(--ink-muted)]">Pesanan</span>
              </div>
            </div>

            <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-0 text-xs">
              {statusBreakdown.map((item) => (
                <li
                  key={item.status}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 text-[var(--ink)]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.status}
                  </span>
                  <span className="font-semibold text-[var(--ink-muted)]">
                    {item.count} ({item.pct}%)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Row 2 Charts: Model Terlaris + Mode Pemesanan */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="admin-panel">
          <h2 className="mb-4 text-base font-bold text-[var(--ink)]">
            Model Buket Terlaris
          </h2>
          <div className="flex flex-col gap-3.5">
            {topModels.map((model, idx) => (
              <div key={model.name}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">
                    {model.name}
                  </span>
                  <span className="text-[var(--ink-muted)]">{model.count} pesanan</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--page)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(8, model.pct)}%`,
                      backgroundColor: idx === 0 ? '#f2c230' : '#86c8b0',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-panel flex flex-col justify-between">
          <div>
            <h2 className="mb-1 text-base font-bold text-[var(--ink)]">
              Preferensi Mode Pemesanan
            </h2>
            <p className="mb-5 text-xs text-[var(--ink-muted)]">
              Perbandingan pesanan Ukuran Standar vs Sesuaikan Budget
            </p>

            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">
                    Ukuran Standar (S / M / L / XL)
                  </span>
                  <span className="font-bold text-[#86c8b0]">
                    {pricingSplit.standard} ({pricingSplit.standardPct}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--page)]">
                  <div
                    className="h-full rounded-full bg-[#86c8b0]"
                    style={{ width: `${pricingSplit.standardPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">
                    Sesuaikan Budget (All-in)
                  </span>
                  <span className="font-bold text-[var(--sb-highlight)]">
                    {pricingSplit.budget} ({pricingSplit.budgetPct}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--page)]">
                  <div
                    className="h-full rounded-full bg-[#f2c230]"
                    style={{ width: `${pricingSplit.budgetPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--page)] px-4 py-3 text-xs">
            <span className="text-[var(--ink-muted)]">Total varian wrap aktif</span>
            <strong className="text-sm text-[var(--ink)]">
              {WRAP_OPTIONS.length} jenis wrap
            </strong>
          </div>
        </div>
      </div>

      {/* Pesanan Terbaru */}
      <div className="admin-panel">
        <h2 className="mb-3 text-base font-bold text-[var(--ink)]">
          Pesanan terbaru
        </h2>
        <ul className="m-0 list-none p-0">
          {recentOrders.map((order) => (
            <li
              key={order.id}
              className="flex items-center justify-between gap-3 border-t border-[var(--line)] py-3 text-sm"
            >
              <div>
                <span className="font-semibold text-[var(--ink)]">
                  {order.modelName} ({order.wrapName})
                </span>
                <span className="ml-2 text-xs text-[var(--ink-muted)]">
                  • {order.customerName}
                </span>
              </div>
              <OrderStatusBadge status={order.status} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AdminProductsPage() {
  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Produk
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Daftar model buket dan pilihan wrap yang tersedia di katalog
        </p>
      </div>

      <div className="admin-panel mb-6">
        <h2 className="mb-4 text-base font-bold text-[var(--ink)]">Model Buket</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Nama Model</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Harga Dasar</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {BOUQUET_MODELS.map((model) => (
                <tr key={model.id} className="border-t border-[var(--line)] text-sm">
                  <td className="px-4 py-3.5 font-semibold text-[var(--ink)]">
                    {model.name}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--ink-muted)]">{model.category}</td>
                  <td className="px-4 py-3.5 font-bold text-[var(--sb-highlight)]">
                    {formatRupiah(model.basePrice)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                      Tersedia
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel">
        <h2 className="mb-4 text-base font-bold text-[var(--ink)]">
          Pilihan Wrap
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WRAP_OPTIONS.map((wrap) => (
            <div
              key={wrap.id}
              className="rounded-2xl border border-[var(--line)] bg-[var(--page)] p-4"
            >
              <div className="font-semibold text-[var(--ink)]">{wrap.name}</div>
              <div className="mt-1 text-xs text-[var(--ink-muted)]">{wrap.note}</div>
              <div className="mt-2 text-sm font-bold text-[var(--sb-highlight)]">
                + {formatRupiah(wrap.priceDelta)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AdminCustomersPage() {
  const { orders } = useApp();

  const customers = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const key = o.customerPhone || o.customerName;
      const existing = map.get(key);
      if (existing) {
        existing.totalOrders += 1;
        existing.totalSpent += Number(o.totalPrice || 0);
      } else {
        map.set(key, {
          name: o.customerName,
          phone: o.customerPhone,
          totalOrders: 1,
          totalSpent: Number(o.totalPrice || 0),
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Pelanggan
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Daftar pelanggan yang pernah melakukan pemesanan
        </p>
      </div>

      <div className="admin-panel">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Nama Pelanggan</th>
                <th className="px-4 py-3">No. WhatsApp</th>
                <th className="px-4 py-3">Jumlah Pesanan</th>
                <th className="px-4 py-3">Total Transaksi</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((cust) => (
                <tr key={cust.phone + cust.name} className="border-t border-[var(--line)] text-sm">
                  <td className="px-4 py-3.5 font-semibold text-[var(--ink)]">
                    {cust.name}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--ink-muted)]">{cust.phone}</td>
                  <td className="px-4 py-3.5">{cust.totalOrders} pesanan</td>
                  <td className="px-4 py-3.5 font-bold text-[var(--sb-highlight)]">
                    {formatRupiah(cust.totalSpent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function AdminPromoPage() {
  const promos = [
    {
      code: 'WISUDA2026',
      title: 'Gratis Kartu Ucapan & Pita Satin',
      desc: 'Berlaku untuk seluruh pemesanan buket ukuran M, L, dan XL.',
      status: 'Aktif',
    },
    {
      code: 'HEMAT30K',
      title: 'Paket Custom Budget Mulai Rp 30.000',
      desc: 'Bebas sesuaikan budget all-in untuk kebutuhan hadiah mendadak.',
      status: 'Aktif',
    },
  ];

  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">Promo</h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Program promo dan penawaran spesial Sreang Florist
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {promos.map((promo) => (
          <div key={promo.code} className="admin-panel">
            <div className="mb-2 flex items-center justify-between">
              <span className="rounded-full bg-[#f2c230] px-3 py-1 text-xs font-bold text-[#1f3d32]">
                {promo.code}
              </span>
              <span className="text-xs font-semibold text-[#86c8b0]">
                {promo.status}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[var(--ink)]">{promo.title}</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">{promo.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AdminSettingsPage() {
  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Pengaturan
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Informasi toko dan kontak WhatsApp admin
        </p>
      </div>

      <div className="admin-panel max-w-2xl space-y-4 text-sm">
        <div className="border-b border-[var(--line)] pb-3">
          <div className="text-xs text-[var(--ink-muted)]">Nama Toko</div>
          <div className="mt-0.5 font-semibold text-[var(--ink)]">
            {STORE_INFO.name}
          </div>
        </div>
        <div className="border-b border-[var(--line)] pb-3">
          <div className="text-xs text-[var(--ink-muted)]">Alamat Toko</div>
          <div className="mt-0.5 font-semibold text-[var(--ink)]">
            {STORE_INFO.address}
          </div>
        </div>
        <div className="border-b border-[var(--line)] pb-3">
          <div className="text-xs text-[var(--ink-muted)]">Jam Operasional</div>
          <div className="mt-0.5 font-semibold text-[var(--ink)]">
            {STORE_INFO.hours}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <div className="text-xs text-[var(--ink-muted)]">WhatsApp Admin</div>
            <div className="mt-0.5 font-semibold text-[var(--sb-highlight)]">
              {STORE_INFO.whatsappDisplay}
            </div>
          </div>
          <a
            href={`https://wa.me/${ADMIN_WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#f2c230] px-4 py-2 text-xs font-semibold text-[#1f3d32]"
          >
            <MessageCircle size={15} />
            Uji Link WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
