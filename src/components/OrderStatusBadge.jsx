const STATUS_CLASS_MAP = {
  'Menunggu Konfirmasi': 'status-waiting',
  Diproses: 'status-processing',
  'Siap Diambil': 'status-ready',
  Selesai: 'status-completed',
  Dibatalkan: 'status-cancelled',
};

export default function OrderStatusBadge({ status }) {
  const cls = STATUS_CLASS_MAP[status] || 'status-waiting';
  return <span className={`status-badge ${cls}`}>{status}</span>;
}
