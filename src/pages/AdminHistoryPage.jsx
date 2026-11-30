import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, History, ArrowLeft, RotateCcw } from 'lucide-react';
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
    <section className="min-h-[calc(100vh-72px)] py-10 pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3.5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sreang-green">
              <History size={15} />
              Panel Admin Sreang Florist
            </span>
            <h1 className="mt-1 font-serif text-2xl text-sreang-ink sm:text-3xl">
              Riwayat Pesanan
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-2 rounded-full border-2 border-sreang-green px-5 py-2.5 text-sm font-semibold text-sreang-green transition hover:bg-sreang-green hover:text-white"
            >
              <ArrowLeft size={16} />
              List Pesanan
            </Link>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={historyOrders.length === 0}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-sreang-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sreang-green-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={16} />
              Export Data (CSV)
            </button>
          </div>
        </div>

        {/* Date Filter + Summary */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-[#DDE6E1] bg-white px-5 py-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="history-start"
                className="mb-1.5 block text-xs font-semibold text-sreang-ink"
              >
                Dari Tanggal Ambil
              </label>
              <input
                id="history-start"
                type="date"
                className="rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="history-end"
                className="mb-1.5 block text-xs font-semibold text-sreang-ink"
              >
                Sampai Tanggal Ambil
              </label>
              <input
                id="history-end"
                type="date"
                className="rounded-xl border border-[#D6E0DB] bg-white px-3.5 py-2 text-sm text-sreang-ink focus:border-sreang-green focus:outline-none"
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sreang-green px-4 py-2 text-xs font-semibold text-sreang-green transition hover:bg-sreang-green hover:text-white"
              >
                <RotateCcw size={15} />
                Reset
              </button>
            )}
          </div>

          <div className="rounded-xl border border-sreang-mint bg-sreang-mint-soft px-4 py-2.5">
            <div className="text-xs text-sreang-muted">
              Total Pendapatan (Selesai)
            </div>
            <div className="text-lg font-bold text-sreang-green">
              {formatRupiah(totalRevenue)}
            </div>
          </div>
        </div>

        {/* History Table */}
        <div className="overflow-hidden rounded-2xl border border-[#DDE6E1] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-left">
              <thead>
                <tr className="bg-sreang-green text-xs text-white">
                  <th className="px-4 py-3.5">ID Pesanan</th>
                  <th className="px-4 py-3.5">Pelanggan</th>
                  <th className="px-4 py-3.5">Detail Rangkaian</th>
                  <th className="px-4 py-3.5">Waktu Ambil</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status Akhir</th>
                </tr>
              </thead>
              <tbody>
                {historyOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-sreang-muted">
                      Belum ada riwayat pesanan pada rentang tanggal tersebut.
                    </td>
                  </tr>
                ) : (
                  historyOrders.map((order) => (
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
