import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Download, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { useApp } from '../context/useApp';
import { HISTORY_ORDER_STATUSES } from '../shared/constants/orderConstants';
import { formatRupiah, formatDateIndo } from '../shared/utils/formatters';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { exportOrdersToCsv, exportOrdersToExcel } from '../features/admin';

export default function AdminHistoryPage() {
  const { orders } = useApp();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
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
