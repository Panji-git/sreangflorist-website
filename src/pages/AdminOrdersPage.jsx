import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  ACTIVE_ORDER_STATUSES,
  ORDER_STATUSES,
} from '../shared/constants/orderConstants';
import { formatRupiah, formatDateIndo } from '../shared/utils/formatters';
import OrderStatusBadge from '../components/OrderStatusBadge';
import CustomSelect from '../components/CustomSelect';

export default function AdminOrdersPage() {
  const { orders, models, updateOrderStatus } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const activeCount = useMemo(
    () => orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
    [orders]
  );

  const completedRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'Selesai')
        .reduce((acc, item) => acc + Number(item.totalPrice || 0), 0),
    [orders]
  );

  const activeOrders = useMemo(() => {
    return orders.filter((order) => {
      const isActive = ACTIVE_ORDER_STATUSES.includes(order.status);
      if (!isActive) return false;

      if (statusFilter !== 'ALL' && order.status !== statusFilter) {
        return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          order.id.toLowerCase().includes(q) ||
          order.customerName.toLowerCase().includes(q) ||
          order.modelName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  return (
    <section className="py-2">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Pesanan
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Ringkasan toko dan daftar pesanan aktif hari ini
          </p>
        </div>

        <Link
          to="/admin/history"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
        >
          Riwayat Pesanan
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
          <span>Pendapatan selesai</span>
          <strong>{formatRupiah(completedRevenue)}</strong>
        </div>
        <div className="admin-card">
          <span>Model buket aktif</span>
          <strong>{models.filter((m) => m.isAvailable !== false).length}</strong>
        </div>
      </div>

      {/* Filter & Table Panel */}
      <div className="admin-panel">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
            />
            <input
              type="text"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] py-2.5 pl-9 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:border-[#f2c230] focus:outline-none"
              placeholder="Cari ID pesanan, nama pemesan, atau model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['ALL', ...ACTIVE_ORDER_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'border-[#f2c230] bg-[#f2c230] text-[#1f3d32]'
                    : 'border-[var(--line)] bg-[var(--page)] text-[var(--ink-muted)] hover:border-[#86c8b0] hover:text-[var(--ink)]'
                }`}
              >
                {status === 'ALL' ? 'Semua Aktif' : status}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {activeOrders.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
              Tidak ada pesanan aktif yang sesuai filter.
            </div>
          ) : (
            activeOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4 text-sm"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-[var(--sb-highlight)]">{order.id}</div>
                    <div className="font-semibold text-[var(--ink)]">{order.customerName}</div>
                    <div className="text-xs text-[var(--ink-muted)]">{order.customerPhone}</div>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="mb-3 space-y-1 border-t border-[var(--line)] pt-2.5 text-xs">
                  <div className="font-semibold text-[var(--ink)]">
                    {order.modelName} • {order.wrapName}
                  </div>
                  <div className="text-[var(--ink-muted)]">
                    {order.pricingMode === 'budget'
                      ? `Custom Budget (${formatRupiah(order.customBudget)})`
                      : order.sizeLabel}
                    {order.notes ? ` — "${order.notes}"` : ''}
                  </div>
                  {order.flowersSummary && (
                    <div className="text-[var(--ink-muted)]">
                      Bunga: {order.flowersSummary}
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[var(--ink-muted)]">
                      {formatDateIndo(order.pickupDate)} • {order.pickupTime} WIB
                    </span>
                    <span className="text-sm font-bold text-[var(--ink)]">
                      {formatRupiah(order.totalPrice)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[var(--ink-muted)]">
                    Ubah Status
                  </label>
                  <CustomSelect
                    ariaLabel={`Ubah status ${order.id}`}
                    className="w-full"
                    buttonClassName="px-3 py-2 text-xs"
                    value={order.status}
                    onChange={(val) => updateOrderStatus(order.id, val)}
                    options={ORDER_STATUSES.map((st) => ({
                      value: st,
                      label: st,
                    }))}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">ID Pesanan</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Detail Rangkaian</th>
                <th className="px-4 py-3">Waktu Ambil</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Ubah Status</th>
              </tr>
            </thead>
            <tbody>
              {activeOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-[var(--ink-muted)]"
                  >
                    Tidak ada pesanan aktif yang sesuai filter.
                  </td>
                </tr>
              ) : (
                activeOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t border-[var(--line)] text-sm text-[var(--ink)]"
                  >
                    <td className="px-4 py-3.5 font-bold text-[var(--sb-highlight)]">
                      {order.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold">{order.customerName}</div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {order.customerPhone}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold">
                        {order.modelName} • {order.wrapName}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {order.pricingMode === 'budget'
                          ? `Custom Budget (${formatRupiah(order.customBudget)})`
                          : order.sizeLabel}
                        {order.notes ? ` — "${order.notes}"` : ''}
                      </div>
                      {order.flowersSummary && (
                        <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                          Bunga: {order.flowersSummary}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div>{formatDateIndo(order.pickupDate)}</div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {order.pickupTime} WIB
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-bold">
                      {formatRupiah(order.totalPrice)}
                    </td>
                    <td className="px-4 py-3.5">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <CustomSelect
                        ariaLabel={`Ubah status ${order.id}`}
                        className="min-w-44"
                        buttonClassName="px-2.5 py-1.5 text-xs"
                        value={order.status}
                        onChange={(val) => updateOrderStatus(order.id, val)}
                        options={ORDER_STATUSES.map((st) => ({
                          value: st,
                          label: st,
                        }))}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
