import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ArrowLeft, RotateCcw } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  HISTORY_ORDER_STATUSES,
  formatRupiah,
  formatDateIndo,
} from '../data/mockData';
import OrderStatusBadge from '../components/OrderStatusBadge';

export default function AdminHistoryPage() {
  const { orders } = useApp();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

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
    const headers = [
      'ID Pesanan',
      'Nama Pelanggan',
      'No. Telepon',
      'Model Buket',
      'Jenis Wrap',
      'Ukuran/Budget',
      'Tanggal Ambil',
      'Jam Ambil',
      'Total Harga',
      'Status',
      'Catatan',
    ];

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = historyOrders.map((o) => [
      o.id,
      o.customerName,
      o.customerPhone,
      o.modelName,
      o.wrapName,
      o.pricingMode === 'budget' ? `Custom Budget (${o.customBudget})` : o.sizeLabel,
      o.pickupDate,
      o.pickupTime,
      o.totalPrice,
      o.status,
      o.notes || '-',
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `riwayat-pesanan-sreang-florist-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
          >
            <ArrowLeft size={16} />
            List Pesanan
          </Link>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={historyOrders.length === 0}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f2c230] px-5 py-2.5 text-sm font-semibold text-[#1f3d32] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export Data (CSV)
          </button>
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

      {/* History Table */}
      <div className="admin-panel">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">ID Pesanan</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Detail Rangkaian</th>
                <th className="px-4 py-3">Waktu Ambil</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status Akhir</th>
              </tr>
            </thead>
            <tbody>
              {historyOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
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
