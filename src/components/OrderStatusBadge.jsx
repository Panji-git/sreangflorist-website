const STATUS_CLASS_MAP = {
  'Menunggu Konfirmasi': 'bg-amber-100 text-amber-800',
  Diproses: 'bg-blue-100 text-blue-800',
  'Siap Diambil': 'bg-emerald-100 text-emerald-800',
  Selesai: 'bg-slate-200 text-slate-800',
  Dibatalkan: 'bg-rose-100 text-rose-800',
};

export default function OrderStatusBadge({ status }) {
  const cls = STATUS_CLASS_MAP[status] || 'bg-amber-100 text-amber-800';
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${cls}`}
    >
      {status}
    </span>
  );
}
