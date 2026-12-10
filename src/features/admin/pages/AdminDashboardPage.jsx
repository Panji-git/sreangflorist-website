import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../../../context/useApp';
import { ACTIVE_ORDER_STATUSES } from '../../../shared/constants/orderConstants';
import { formatRupiah } from '../../../shared/utils/formatters';
import OrderStatusBadge from '../../../components/OrderStatusBadge';
import {
  buildWeeklySales,
  calculateWeeklyGrowth,
  buildDonutSegments,
  buildPricingSplit,
  buildStatusBreakdown,
  buildTopFlowers,
  buildTopPackages,
  calculateRevenueAndAverage,
} from '../domain/dashboardStats';

export default function AdminDashboardPage() {
  const { orders, packages, flowers, wraps } = useApp();

  const activeCount = useMemo(
    () => orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
    [orders]
  );

  const { totalRevenue, averageOrderValue } = useMemo(
    () => calculateRevenueAndAverage(orders),
    [orders]
  );

  const weeklySales = useMemo(() => buildWeeklySales(orders), [orders]);
  const weeklyGrowth = useMemo(() => calculateWeeklyGrowth(orders), [orders]);

  const weeklyTotal = useMemo(
    () => weeklySales.reduce((sum, d) => sum + d.amount, 0),
    [weeklySales]
  );

  const maxWeeklyAmount = useMemo(
    () => Math.max(1, ...weeklySales.map((d) => d.amount)),
    [weeklySales]
  );

  const topPackages = useMemo(
    () => buildTopPackages(orders, packages),
    [orders, packages]
  );
  const topFlowers = useMemo(
    () => buildTopFlowers(orders, flowers),
    [orders, flowers]
  );
  const statusBreakdown = useMemo(() => buildStatusBreakdown(orders), [orders]);
  const donutSegments = useMemo(
    () => buildDonutSegments(statusBreakdown),
    [statusBreakdown]
  );
  const pricingSplit = useMemo(() => buildPricingSplit(orders), [orders]);
  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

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

      {/* Row 1 Charts */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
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
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                weeklyGrowth.trend === 'down'
                  ? 'bg-rose-500/15 text-rose-400'
                  : weeklyGrowth.trend === 'neutral'
                    ? 'bg-slate-500/15 text-[var(--ink-muted)]'
                    : 'bg-[#86c8b0]/20 text-[#86c8b0]'
              }`}
            >
              {weeklyGrowth.trend === 'down' ? (
                <TrendingDown size={13} />
              ) : (
                <TrendingUp size={13} />
              )}
              {weeklyGrowth.label}
            </span>
          </div>

          <div className="grid h-48 grid-cols-7 items-end gap-2.5 pt-4">
            {weeklySales.map((item) => {
              const heightPct =
                item.amount > 0
                  ? Math.max(14, Math.round((item.amount / maxWeeklyAmount) * 100))
                  : 4;
              const isPeak = item.amount > 0 && item.amount === maxWeeklyAmount;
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
                <span className="text-[10px] text-[var(--ink-muted)]">
                  Pesanan
                </span>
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

      {/* Row 2 Charts */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="admin-panel">
          <h2 className="mb-4 text-base font-bold text-[var(--ink)]">
            Paket Jadi Terlaris
          </h2>
          <div className="flex flex-col gap-3.5">
            {topPackages.map((pkg, idx) => (
              <div key={pkg.name}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-[var(--ink)]">
                    {pkg.name}
                  </span>
                  <span className="shrink-0 text-[var(--ink-muted)]">
                    {pkg.count} pesanan
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--page)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(pkg.count > 0 ? 8 : 4, pkg.pct)}%`,
                      backgroundColor: idx === 0 && pkg.count > 0 ? '#f2c230' : '#86c8b0',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-panel">
          <h2 className="mb-4 text-base font-bold text-[var(--ink)]">
            Jenis Bunga Terlaris
          </h2>
          <div className="flex flex-col gap-3.5">
            {topFlowers.map((flower, idx) => (
              <div key={flower.name}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-[var(--ink)]">
                    {flower.name}
                  </span>
                  <span className="shrink-0 text-[var(--ink-muted)]">
                    {flower.count} pesanan
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--page)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(flower.count > 0 ? 8 : 4, flower.pct)}%`,
                      backgroundColor:
                        idx === 0 && flower.count > 0 ? '#f2c230' : '#86c8b0',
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
            <span className="text-[var(--ink-muted)]">
              Total varian wrap aktif
            </span>
            <strong className="text-sm text-[var(--ink)]">
              {wraps.filter((w) => w.isAvailable !== false).length} jenis wrap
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
