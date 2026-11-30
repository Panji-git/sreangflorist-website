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
              <ClipboardList size={15} />
              Panel Admin Sreang Florist
            </span>
            <h1 style={{ margin: '4px 0 0', fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
              List Pesanan Aktif
            </h1>
          </div>

          <Link to="/admin/history" className="btn btn-outline">
            Lihat Riwayat Pesanan
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Filter Bar */}
        <div
          style={{
            backgroundColor: 'var(--white)',
            border: '1px solid var(--border-soft)',
            borderRadius: '16px',
            padding: '16px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '22px',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '380px' }}>
            <Search
              size={16}
              color="#54645D"
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            <input
              type="text"
              className="form-input"
              placeholder="Cari ID pesanan, nama pemesan, atau model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '36px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['ALL', ...ACTIVE_ORDER_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`btn ${statusFilter === status ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '7px 14px', fontSize: '0.8rem' }}
              >
                {status === 'ALL' ? 'Semua Aktif' : status}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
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
                minWidth: '860px',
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
                  <th style={{ padding: '14px 16px' }}>Status</th>
                  <th style={{ padding: '14px 16px' }}>Ubah Status</th>
                </tr>
              </thead>
              <tbody>
                {activeOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      style={{
                        padding: '40px 16px',
                        textAlign: 'center',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      Tidak ada pesanan aktif yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  activeOrders.map((order) => (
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
                          {order.notes ? ` — "${order.notes}"` : ''}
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
                      <td style={{ padding: '14px 16px' }}>
                        <select
                          aria-label={`Ubah status ${order.id}`}
                          className="form-select"
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          style={{ padding: '7px 10px', fontSize: '0.8rem', minWidth: '170px' }}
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
