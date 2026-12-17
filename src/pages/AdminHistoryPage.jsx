import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Download, Edit2, Eye, FileSpreadsheet, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  DEFAULT_PICKUP_DATE,
  DEFAULT_PICKUP_TIME,
  HISTORY_ORDER_STATUSES,
  ORDER_STATUSES,
} from '../shared/constants/orderConstants';
import { formatRupiah, formatDateIndo } from '../shared/utils/formatters';
import OrderStatusBadge from '../components/OrderStatusBadge';
import CustomSelect from '../components/CustomSelect';
import ConfirmModal from '../components/ConfirmModal';
import OrderDetailModal from '../components/OrderDetailModal';
import RupiahInput from '../components/RupiahInput';
import { exportOrdersToCsv, exportOrdersToExcel } from '../features/admin';

const INITIAL_ORDER_FORM = {
  customerName: '',
  customerPhone: '',
  style: 'Cone Style',
  wrap: 'Cellophane Transparan',
  size: 'M',
  totalPrice: 50000,
  pickupDate: DEFAULT_PICKUP_DATE,
  pickupTime: DEFAULT_PICKUP_TIME,
  status: 'Selesai',
  notes: '',
};

export default function AdminHistoryPage() {
  const { orders, models, wraps, sizes, isLoadingInitial, addOrder, updateOrder, updateOrderStatus, deleteOrder, showToast } = useApp();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [deletingOrder, setDeletingOrder] = useState(null);
  const [detailOrder, setDetailOrder] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState(INITIAL_ORDER_FORM);
  const exportMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const historyOrders = useMemo(() => {
    return orders.filter((order) => {
      if (!HISTORY_ORDER_STATUSES.includes(order.status)) return false;

      if (startDate && order.pickupDate < startDate) return false;
      if (endDate && order.pickupDate > endDate) return false;
      return true;
    });
  }, [orders, startDate, endDate]);

  const totalRevenue = useMemo(
    () =>
      historyOrders
        .filter((o) => o.status === 'Selesai')
        .reduce((acc, item) => acc + Number(item.totalPrice || 0), 0),
    [historyOrders]
  );

  const handleExportCSV = () => {
    exportOrdersToCsv(historyOrders);
    setExportMenuOpen(false);
  };

  const handleExportExcel = () => {
    exportOrdersToExcel(historyOrders);
    setExportMenuOpen(false);
  };

  const openAddModal = () => {
    setEditingOrder(null);
    setForm({
      ...INITIAL_ORDER_FORM,
      style: models[0]?.name || 'Cone Style',
      wrap: wraps[0]?.name || 'Cellophane Transparan',
      size: sizes[0]?.id || 'M',
    });
    setModalOpen(true);
  };

  const openEditModal = (order) => {
    setEditingOrder(order);
    setForm({
      customerName: order.customerName || '',
      customerPhone: order.customerPhone || '',
      style: order.modelName || order.style || '',
      wrap: order.wrapName || order.wrap || '',
      size: order.size || order.sizeId || 'M',
      totalPrice: Number(order.totalPrice) || 0,
      pickupDate: order.pickupDate || DEFAULT_PICKUP_DATE,
      pickupTime: order.pickupTime || DEFAULT_PICKUP_TIME,
      status: order.status || 'Selesai',
      notes: order.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (editingOrder) {
        const ok = await updateOrder(editingOrder.id, {
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          style: form.style,
          wrap: form.wrap,
          size: form.size,
          totalPrice: Number(form.totalPrice) || 0,
          pickupDate: form.pickupDate,
          pickupTime: form.pickupTime,
          status: form.status,
          notes: form.notes,
        });
        if (ok) {
          showToast(`Laporan ${editingOrder.id} berhasil diperbarui.`, 'success');
          setModalOpen(false);
        }
      } else {
        const created = await addOrder({
          catalogId: 'buket',
          customerName: form.customerName.trim(),
          customerPhone: form.customerPhone.trim(),
          style: form.style.trim(),
          wrap: form.wrap.trim(),
          size: form.size.trim() || 'M',
          jenis_bunga: ['Mix Bebas'],
          pricingMode: 'standard',
          subtotal: Number(form.totalPrice) || 0,
          discountAmount: 0,
          totalPrice: Number(form.totalPrice) || 0,
          pickupDate: form.pickupDate,
          pickupTime: form.pickupTime,
          notes: form.notes.trim(),
        });
        if (created?.id && form.status !== created.status) {
          await updateOrderStatus(created.id, form.status);
        }
        showToast(`Laporan ${created?.id || ''} berhasil ditambahkan.`, 'success');
        setModalOpen(false);
      }
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan data laporan.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingOrder || isDeleting) return;
    setIsDeleting(true);
    try {
      const ok = await deleteOrder(deletingOrder.id);
      if (ok) {
        showToast(`Laporan ${deletingOrder.id} berhasil dihapus.`, 'success');
      }
    } finally {
      setIsDeleting(false);
      setDeletingOrder(null);
    }
  };

  const inputCls =
    'w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none';

  return (
    <section className="py-2">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Riwayat Pesanan
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Arsip pesanan selesai dan dibatalkan beserta ekspor laporan CSV
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <Plus size={16} />
            Tambah Laporan
          </button>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
          >
            <ArrowLeft size={16} />
            List Pesanan
          </Link>
          <div ref={exportMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setExportMenuOpen((prev) => !prev)}
              disabled={historyOrders.length === 0}
              aria-expanded={exportMenuOpen}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f2c230] px-5 py-2.5 text-sm font-semibold text-[#1f3d32] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={16} />
              Download Laporan
              <ChevronDown
                size={15}
                className={`transition-transform ${exportMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {exportMenuOpen && (
              <div className="absolute right-0 z-20 mt-1.5 w-40 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)] p-1 shadow-xl">
                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold leading-none text-[var(--ink)] transition hover:bg-[#f2c230]/15"
                >
                  <FileSpreadsheet size={13} className="shrink-0 text-emerald-500" />
                  EXCEL (.xls)
                </button>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold leading-none text-[var(--ink)] transition hover:bg-[#f2c230]/15"
                >
                  <Download size={13} className="shrink-0 text-[var(--sb-highlight)]" />
                  CSV (.csv)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Date Filter + Summary */}
      <div className="admin-panel mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="history-start"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]"
            >
              Dari Tanggal Ambil
            </label>
            <input
              id="history-start"
              type="date"
              className="rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="history-end"
              className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]"
            >
              Sampai Tanggal Ambil
            </label>
            <input
              id="history-end"
              type="date"
              className="rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--page)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
            >
              <RotateCcw size={15} />
              Reset
            </button>
          )}
        </div>

        <div className="rounded-2xl bg-[#86c8b0] px-5 py-3 text-[#1f3d32]">
          <div className="text-xs font-medium">Total Pendapatan (Selesai)</div>
          <div className="text-xl font-bold">{formatRupiah(totalRevenue)}</div>
        </div>
      </div>

      {/* History Table / Mobile Cards */}
      <div className="admin-panel">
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
                  <div className="h-6 w-24 rounded-full bg-[var(--line)]" />
                </div>
                <div className="mb-3 space-y-1.5 border-t border-[var(--line)] pt-2.5">
                  <div className="h-3.5 w-48 rounded bg-[var(--line)]" />
                  <div className="h-3 w-36 rounded bg-[var(--line)]" />
                </div>
                <div className="flex gap-2">
                  <div className="h-8 flex-1 rounded-lg bg-[var(--line)]" />
                  <div className="h-8 flex-1 rounded-lg bg-[var(--line)]" />
                  <div className="h-8 flex-1 rounded-lg bg-[var(--line)]" />
                </div>
              </div>
            ))
          ) : historyOrders.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
              Belum ada riwayat pesanan pada rentang tanggal tersebut.
            </div>
          ) : (
            historyOrders.map((order) => (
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

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailOrder(order)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230]"
                  >
                    <Eye size={13} />
                    Detail
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(order)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230]"
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingOrder(order)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-[var(--card)] px-3 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
                  >
                    <Trash2 size={13} />
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">ID Pesanan</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Detail Rangkaian</th>
                <th className="px-4 py-3">Waktu Ambil</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status Akhir</th>
                <th className="px-4 py-3 text-right">Aksi</th>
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
                    <td className="px-4 py-3.5"><div className="h-6 w-24 rounded-full bg-[var(--line)]" /></td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-2">
                        <div className="h-7 w-16 rounded-lg bg-[var(--line)]" />
                        <div className="h-7 w-14 rounded-lg bg-[var(--line)]" />
                        <div className="h-7 w-16 rounded-lg bg-[var(--line)]" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : historyOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-[var(--ink-muted)]"
                  >
                    Belum ada riwayat pesanan pada rentang tanggal tersebut.
                  </td>
                </tr>
              ) : (
                historyOrders.map((order) => (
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
                      <div className="flex justify-end gap-2">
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
                        <button
                          type="button"
                          onClick={() => setDeletingOrder(order)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1.5 text-xs font-medium text-rose-500 transition hover:bg-rose-500/10"
                        >
                          <Trash2 size={13} />
                          Hapus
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

      {/* Modal Tambah / Edit Laporan */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink)]">
                {editingOrder ? `Edit Laporan ${editingOrder.id}` : 'Tambah Laporan Pesanan'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Nama Pelanggan
                  </label>
                  <input
                    type="text"
                    required
                    className={inputCls}
                    value={form.customerName}
                    onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))}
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
                    value={form.customerPhone}
                    onChange={(e) => setForm((p) => ({ ...p, customerPhone: e.target.value }))}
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
                    value={form.style}
                    onChange={(e) => setForm((p) => ({ ...p, style: e.target.value }))}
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
                    value={form.wrap}
                    onChange={(e) => setForm((p) => ({ ...p, wrap: e.target.value }))}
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
                    value={form.size}
                    onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Total Harga (Rp)
                  </label>
                  <RupiahInput
                    required
                    className={inputCls}
                    value={form.totalPrice}
                    onChange={(val) => setForm((p) => ({ ...p, totalPrice: val }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Status Akhir
                  </label>
                  <CustomSelect
                    value={form.status}
                    onChange={(val) => setForm((p) => ({ ...p, status: val }))}
                    options={(editingOrder ? ORDER_STATUSES : HISTORY_ORDER_STATUSES).map((s) => ({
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
                    value={form.pickupDate}
                    onChange={(e) => setForm((p) => ({ ...p, pickupDate: e.target.value }))}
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
                    value={form.pickupTime}
                    onChange={(e) => setForm((p) => ({ ...p, pickupTime: e.target.value }))}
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
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-full bg-[#f2c230] px-5 py-2 text-xs font-bold text-[#143a2a] disabled:opacity-50"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <OrderDetailModal
        order={detailOrder}
        onClose={() => setDetailOrder(null)}
      />

      <ConfirmModal
        open={Boolean(deletingOrder)}
        title="Hapus Laporan Pesanan?"
        message={`Laporan "${deletingOrder?.id || ''}" atas nama ${deletingOrder?.customerName || ''} akan dihapus permanen dari database.`}
        confirmLabel="Hapus"
        loadingLabel="Menghapus..."
        isLoading={isDeleting}
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setDeletingOrder(null);
        }}
      />
    </section>
  );
}
