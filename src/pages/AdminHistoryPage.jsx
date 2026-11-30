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
    <section style={{ padding: '42px 0 72px', minHeight: 'calc(100vh - 72px)' }}>
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '14px',
            marginBottom: '26px',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--green-primary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              <History size={15} />
              Panel Admin Sreang Florist
            </span>
            <h1 style={{ margin: '4px 0 0', fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
              Riwayat Pesanan
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link to="/admin/orders" className="btn btn-outline">
              <ArrowLeft size={16} />
              List Pesanan
            </Link>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={historyOrders.length === 0}
              className="btn btn-primary"
            >
              <Download size={16} />
              Export Data (CSV)
            </button>
          </div>
        </div>

        {/* Date Filter + Summary */}
        <div
          style={{
            backgroundColor: 'var(--white)',
            border: '1px solid var(--border-soft)',
            borderRadius: '16px',
            padding: '18px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '22px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
            <div>
              <label className="form-label" htmlFor="history-start">
                Dari Tanggal Ambil
              </label>
              <input
                id="history-start"
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="history-end">
                Sampai Tanggal Ambil
              </label>
              <input
                id="history-end"
                type="date"
                className="form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            {(startDate || endDate) && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
                style={{ padding: '10px 16px' }}
              >
                <RotateCcw size={15} />
                Reset
              </button>
            )}
          </div>

          <div
            style={{
              backgroundColor: 'var(--mint-soft)',
              padding: '10px 18px',
              borderRadius: '12px',
              border: '1px solid var(--mint-card)',
            }}
          >
            <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
              Total Pendapatan (Selesai)
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--green-primary)' }}>
              {formatRupiah(totalRevenue)}
            </div>
          </div>
        </div>

        {/* History Table */}
        <div
          style={{
            backgroundColor: 'var(--white)',
            border: '1px solid var(--border-soft)',
            borderRadius: '18px',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: '800px',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: 'var(--green-primary)',
                    color: 'var(--white)',
                    fontSize: '0.82rem',
                  }}
                >
                  <th style={{ padding: '14px 16px' }}>ID Pesanan</th>
                  <th style={{ padding: '14px 16px' }}>Pelanggan</th>
                  <th style={{ padding: '14px 16px' }}>Detail Rangkaian</th>
                  <th style={{ padding: '14px 16px' }}>Waktu Ambil</th>
                  <th style={{ padding: '14px 16px' }}>Total</th>
                  <th style={{ padding: '14px 16px' }}>Status Akhir</th>
                </tr>
              </thead>
              <tbody>
                {historyOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{
                        padding: '40px 16px',
                        textAlign: 'center',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      Belum ada riwayat pesanan pada rentang tanggal tersebut.
                    </td>
                  </tr>
                ) : (
                  historyOrders.map((order) => (
                    <tr
                      key={order.id}
                      style={{
                        borderBottom: '1px solid #EEF2F0',
                        fontSize: '0.86rem',
                      }}
                    >
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--green-primary)' }}>
                        {order.id}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                          {order.customerPhone}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: 600 }}>
                          {order.modelName} • {order.wrapName}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                          {order.pricingMode === 'budget'
                            ? `Custom Budget (${formatRupiah(order.customBudget)})`
                            : order.sizeLabel}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                        <div>{formatDateIndo(order.pickupDate)}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                          {order.pickupTime} WIB
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {formatRupiah(order.totalPrice)}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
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
