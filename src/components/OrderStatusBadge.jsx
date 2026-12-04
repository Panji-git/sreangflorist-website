import { STATUS_BADGE_MAP } from '../shared/constants/orderConstants';

export default function OrderStatusBadge({ status }) {
  const cls = STATUS_BADGE_MAP[status] || 'bg-amber-100 text-amber-800';
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${cls}`}
    >
      {status}
    </span>
  );
}
