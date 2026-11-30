import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ClipboardList, ArrowRight } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  ACTIVE_ORDER_STATUSES,
  ORDER_STATUSES,
  formatRupiah,
  formatDateIndo,
} from '../data/mockData';
import OrderStatusBadge from '../components/OrderStatusBadge';

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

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
    <section className="min-h-[calc(100vh-72px)] py-10 pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3.5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sreang-green">
              <ClipboardList size={15} />
              Panel Admin Sreang Florist
            </span>
            <h1 className="mt-1 font-serif text-2xl text-sreang-ink sm:text-3xl">
              List Pesanan Aktif
            </h1>
          </div>

          <Link
            to="/admin/history"
            className="inline-flex items-center gap-2 rounded-full border-2 border-sreang-green px-5 py-2.5 text-sm font-semibold text-sreang-green transition hover:bg-sreang-green hover:text-white"
          >
            Lihat Riwayat Pesanan
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDE6E1] bg-white p-4">
          <div className="relative w-full max-w-sm flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-sreang-muted"
            />
            <input
              type="text"
              className="w-full rounded-xl border border-[#D6E0DB] bg-white py-2.5 pl-9 pr-3.5 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none focus:ring-2 focus:ring-sreang-green/20"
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
                    ? 'border-sreang-green bg-sreang-green text-white'
                    : 'border-sreang-green text-sreang-green hover:bg-sreang-green hover:text-white'
                }`}
              >
                {status === 'ALL' ? 'Semua Aktif' : status}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-hidden rounded-2xl border border-[#DDE6E1] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="bg-sreang-green text-xs text-white">
                  <th className="px-4 py-3.5">ID Pesanan</th>
                  <th className="px-4 py-3.5">Pelanggan</th>
                  <th className="px-4 py-3.5">Detail Rangkaian</th>
                  <th className="px-4 py-3.5">Waktu Ambil</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Ubah Status</th>
                </tr>
              </thead>
              <tbody>
                {activeOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-sreang-muted">
                      Tidak ada pesanan aktif yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  activeOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-[#EEF2F0] text-sm last:border-b-0"
                    >
                      <td className="px-4 py-3.5 font-bold text-sreang-green">
                        {order.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold">{order.customerName}</div>
                        <div className="text-xs text-sreang-muted">
                          {order.customerPhone}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold">
                          {order.modelName} • {order.wrapName}
                        </div>
                        <div className="text-xs text-sreang-muted">
                          {order.pricingMode === 'budget'
                            ? `Custom Budget (${formatRupiah(order.customBudget)})`
                            : order.sizeLabel}
                          {order.notes ? ` — "${order.notes}"` : ''}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <div>{formatDateIndo(order.pickupDate)}</div>
                        <div className="text-xs text-sreang-muted">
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
                        <select
                          aria-label={`Ubah status ${order.id}`}
                          className="min-w-44 rounded-xl border border-[#D6E0DB] bg-white px-2.5 py-1.5 text-xs text-sreang-ink focus:border-sreang-green focus:outline-none"
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
