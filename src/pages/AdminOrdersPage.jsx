import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Edit2, Eye, X } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  ACTIVE_ORDER_STATUSES,
  DEFAULT_PICKUP_DATE,
  DEFAULT_PICKUP_TIME,
  ORDER_STATUSES,
} from '../shared/constants/orderConstants';
import { formatRupiah, formatDateIndo } from '../shared/utils/formatters';
import OrderStatusBadge from '../components/OrderStatusBadge';
import CustomSelect from '../components/CustomSelect';
import OrderDetailModal from '../components/OrderDetailModal';
import RupiahInput from '../components/RupiahInput';

export default function AdminOrdersPage() {
  const { orders, models, updateOrderStatus, updateOrder, showToast, isLoadingInitial } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [detailOrder, setDetailOrder] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    customerName: '',
    customerPhone: '',
    style: '',
    wrap: '',
    size: 'M',
    totalPrice: 0,
    pickupDate: DEFAULT_PICKUP_DATE,
    pickupTime: DEFAULT_PICKUP_TIME,
    status: 'Menunggu Konfirmasi',
    notes: '',
  });

  const openEditModal = (order) => {
    setEditingOrder(order);
    setEditForm({
      customerName: order.customerName || '',
      customerPhone: order.customerPhone || '',
      style: order.modelName || order.style || '',
      wrap: order.wrapName || order.wrap || '',
      size: order.size || order.sizeId || 'M',
      totalPrice: Number(order.totalPrice) || 0,
      pickupDate: order.pickupDate || DEFAULT_PICKUP_DATE,
      pickupTime: order.pickupTime || DEFAULT_PICKUP_TIME,
      status: order.status || 'Menunggu Konfirmasi',
      notes: order.notes || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingOrder || isSavingEdit) return;
    setIsSavingEdit(true);
    try {
      const ok = await updateOrder(editingOrder.id, {
        customerName: editForm.customerName,
        customerPhone: editForm.customerPhone,
        style: editForm.style,
        wrap: editForm.wrap,
        size: editForm.size,
        totalPrice: Number(editForm.totalPrice) || 0,
        pickupDate: editForm.pickupDate,
        pickupTime: editForm.pickupTime,
        status: editForm.status,
        notes: editForm.notes,
      });
      if (ok) {
        showToast(`Pesanan ${editingOrder.id} berhasil diperbarui.`, 'success');
        setEditingOrder(null);
      }
    } finally {
      setIsSavingEdit(false);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none';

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
          {isLoadingInitial ? (
            [1, 2, 3].map((n) => (
              <div
                key={n}
                className="animate-pulse rounded-xl border border-[var(--line)] bg-[var(--page)] p-4"
              >
                <div className="mb-2 flex items-start justify-between">
                  <div className="space-y-1.5">
                    <div className="h-4 w-20 rounded bg-[var(--line)]" />
                    <div className="h-4 w-32 rounded bg-[var(--line)]" />
                    <div className="h-3 w-24 rounded bg-[var(--line)]" />
                  </div>
                  <div className="h-6 w-28 rounded-full bg-[var(--line)]" />
                </div>
                <div className="mb-3 space-y-1.5 border-t border-[var(--line)] pt-2.5">
                  <div className="h-3.5 w-48 rounded bg-[var(--line)]" />
                  <div className="h-3 w-36 rounded bg-[var(--line)]" />
                  <div className="flex justify-between pt-1">
                    <div className="h-3 w-28 rounded bg-[var(--line)]" />
                    <div className="h-4 w-20 rounded bg-[var(--line)]" />
                  </div>
                </div>
                <div className="h-9 w-full rounded-xl bg-[var(--line)]" />
              </div>
            ))
          ) : activeOrders.length === 0 ? (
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
                  <div className="flex items-center gap-2">
                    <CustomSelect
                      ariaLabel={`Ubah status ${order.id}`}
                      className="flex-1"
                      buttonClassName="px-3 py-2 text-xs"
                      value={order.status}
                      onChange={(val) => updateOrderStatus(order.id, val)}
                      options={ORDER_STATUSES.map((st) => ({
                        value: st,
                        label: st,
                      }))}
                    />
                    <button
                      type="button"
                      onClick={() => setDetailOrder(order)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230]"
                    >
                      <Eye size={14} />
                      Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(order)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230]"
                    >
                      <Edit2 size={14} />
                      Edit
                    </button>
                  </div>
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
              {isLoadingInitial ? (
                [1, 2, 3, 4].map((n) => (
                  <tr key={n} className="animate-pulse border-t border-[var(--line)]">
                    <td className="px-4 py-3.5"><div className="h-4 w-20 rounded bg-[var(--line)]" /></td>
                    <td className="px-4 py-3.5">
                      <div className="mb-1.5 h-4 w-28 rounded bg-[var(--line)]" />
                      <div className="h-3 w-24 rounded bg-[var(--line)]" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="mb-1.5 h-4 w-48 rounded bg-[var(--line)]" />
                      <div className="h-3 w-36 rounded bg-[var(--line)]" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="mb-1.5 h-4 w-28 rounded bg-[var(--line)]" />
                      <div className="h-3 w-16 rounded bg-[var(--line)]" />
                    </td>
                    <td className="px-4 py-3.5"><div className="h-4 w-20 rounded bg-[var(--line)]" /></td>
                    <td className="px-4 py-3.5"><div className="h-6 w-28 rounded-full bg-[var(--line)]" /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex gap-2">
                        <div className="h-8 w-44 rounded-xl bg-[var(--line)]" />
                        <div className="h-8 w-16 rounded-lg bg-[var(--line)]" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : activeOrders.length === 0 ? (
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
                      <div className="flex items-center gap-2">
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
                        <button
                          type="button"
                          onClick={() => setDetailOrder(order)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:border-[#f2c230]"
                        >
                          <Eye size={13} />
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(order)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:border-[#f2c230]"
                        >
                          <Edit2 size={13} />
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <OrderDetailModal
        order={detailOrder}
        onClose={() => setDetailOrder(null)}
      />

      {/* Modal Edit Pesanan Aktif */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink)]">
                Edit Pesanan {editingOrder.id}
              </h2>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Nama Pelanggan
                  </label>
                  <input
                    type="text"
                    required
                    className={inputCls}
                    value={editForm.customerName}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, customerName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    No. WhatsApp / HP
                  </label>
                  <input
                    type="text"
                    required
                    className={inputCls}
                    value={editForm.customerPhone}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, customerPhone: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Model / Style
                  </label>
                  <input
                    type="text"
                    required
                    className={inputCls}
                    value={editForm.style}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, style: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Jenis Wrap
                  </label>
                  <input
                    type="text"
                    required
                    className={inputCls}
                    value={editForm.wrap}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, wrap: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Ukuran
                  </label>
                  <input
                    type="text"
                    className={inputCls}
                    value={editForm.size}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, size: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Total Harga (Rp)
                  </label>
                  <RupiahInput
                    required
                    className={inputCls}
                    value={editForm.totalPrice}
                    onChange={(val) =>
                      setEditForm((p) => ({ ...p, totalPrice: val }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Status
                  </label>
                  <CustomSelect
                    value={editForm.status}
                    onChange={(val) =>
                      setEditForm((p) => ({ ...p, status: val }))
                    }
                    options={ORDER_STATUSES.map((s) => ({
                      value: s,
                      label: s,
                    }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Tanggal Ambil
                  </label>
                  <input
                    type="date"
                    required
                    className={inputCls}
                    value={editForm.pickupDate}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, pickupDate: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Jam Ambil
                  </label>
                  <input
                    type="time"
                    required
                    className={inputCls}
                    value={editForm.pickupTime}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, pickupTime: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Catatan
                </label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editForm.notes}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, notes: e.target.value }))
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="cursor-pointer rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="cursor-pointer rounded-full bg-[#f2c230] px-5 py-2 text-xs font-bold text-[#143a2a] disabled:opacity-50"
                >
                  {isSavingEdit ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
