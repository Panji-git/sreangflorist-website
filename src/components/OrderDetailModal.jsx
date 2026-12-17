import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  Clock,
  Flower2,
  MessageCircle,
  Package,
  Phone,
  Receipt,
  StickyNote,
  User,
  X,
} from 'lucide-react';
import { formatDateIndo, formatRupiah } from '../shared/utils/formatters';
import OrderStatusBadge from './OrderStatusBadge';

/**
 * Popup detail card displaying full order specifications, flower quantities,
 * pickup schedule, notes, and pricing breakdown for admin pages.
 */
export default function OrderDetailModal({ order, onClose }) {
  useEffect(() => {
    if (!order) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const cleanPhone = String(order.customerPhone || '').replace(/\D/g, '');
  const waPhone = cleanPhone.startsWith('0')
    ? `62${cleanPhone.slice(1)}`
    : cleanPhone;
  const waUrl = waPhone
    ? `https://wa.me/${waPhone}?text=${encodeURIComponent(
        `Halo ${order.customerName || 'Kak'}, mengenai pesanan ${order.id} di Sreang Florist...`
      )}`
    : '';

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] overflow-y-auto overscroll-none bg-black/70"
      style={{ WebkitOverflowScrolling: 'touch' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
      onClick={onClose}
    >
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="w-full max-w-xl rounded-2xl border border-[#dde6e1] bg-white p-6 text-sreang-ink shadow-2xl sm:p-7 [[data-theme=dark]_&]:border-[#284236] [[data-theme=dark]_&]:bg-[#152820] [[data-theme=dark]_&]:text-[#eef5f1]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#dde6e1] pb-4 [[data-theme=dark]_&]:border-[#284236]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id="order-detail-title"
                  className="text-lg font-bold text-sreang-green [[data-theme=dark]_&]:text-[#f2c230]"
                >
                  {order.id}
                </h2>
                <OrderStatusBadge status={order.status} />
              </div>
              <p className="mt-1 text-xs text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                Detail lengkap pesanan pelanggan
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail pesanan"
              className="cursor-pointer rounded-lg p-1.5 text-sreang-muted transition hover:bg-[#f1f6f3] hover:text-sreang-ink [[data-theme=dark]_&]:text-[#a9bdb3] [[data-theme=dark]_&]:hover:bg-[#1e352b] [[data-theme=dark]_&]:hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-4 text-sm">
            {/* Pelanggan */}
            <div className="rounded-xl border border-[#dde6e1] bg-[#f7faf8] p-4 [[data-theme=dark]_&]:border-[#284236] [[data-theme=dark]_&]:bg-[#101e18]">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                Data Pelanggan
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-semibold">
                    <User size={15} className="text-sreang-green [[data-theme=dark]_&]:text-[#f2c230]" />
                    {order.customerName}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                    <Phone size={14} />
                    {order.customerPhone || '-'}
                  </div>
                </div>
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <MessageCircle size={13} />
                    Chat Pelanggan
                  </a>
                )}
              </div>
            </div>

            {/* Rangkaian & Bunga */}
            <div className="rounded-xl border border-[#dde6e1] bg-[#f7faf8] p-4 [[data-theme=dark]_&]:border-[#284236] [[data-theme=dark]_&]:bg-[#101e18]">
              <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                <Package size={13} />
                Detail Rangkaian
              </div>
              <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">Model / Style</span>
                  <div className="mt-0.5 font-semibold">
                    {order.modelName || order.style || '-'}
                  </div>
                </div>
                <div>
                  <span className="text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">Jenis Wrap</span>
                  <div className="mt-0.5 font-semibold">
                    {order.wrapName || order.wrap || '-'}
                  </div>
                </div>
                <div>
                  <span className="text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">Ukuran / Mode</span>
                  <div className="mt-0.5 font-semibold">
                    {order.pricingMode === 'budget'
                      ? `Custom Budget (${formatRupiah(order.customBudget)})`
                      : order.sizeLabel || '-'}
                  </div>
                </div>
              </div>

              <div className="mt-3.5 border-t border-dashed border-[#dde6e1] pt-3 [[data-theme=dark]_&]:border-[#284236]">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
                  <Flower2 size={14} className="text-sreang-green [[data-theme=dark]_&]:text-[#f2c230]" />
                  Bunga yang Dipesan
                </div>
                {Array.isArray(order.selectedFlowers) && order.selectedFlowers.length > 0 ? (
                  <ul className="space-y-1.5 text-xs">
                    {order.selectedFlowers.map((fl, idx) => (
                      <li
                        key={fl.id || idx}
                        className="flex items-center justify-between rounded-lg border border-[#e5ede8] bg-white px-3 py-1.5 [[data-theme=dark]_&]:border-[#233b30] [[data-theme=dark]_&]:bg-[#162820]"
                      >
                        <span className="font-medium">
                          {fl.name}{' '}
                          <span className="font-bold text-sreang-green [[data-theme=dark]_&]:text-[#f2c230]">
                            ({fl.qty}x)
                          </span>
                        </span>
                        {fl.subtotal > 0 && (
                          <span className="text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                            {formatRupiah(fl.subtotal)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-xs text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                    {order.flowersSummary || 'Mix Bebas'}
                  </div>
                )}
              </div>
            </div>

            {/* Waktu Ambil & Catatan */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#dde6e1] bg-[#f7faf8] p-3.5 text-xs [[data-theme=dark]_&]:border-[#284236] [[data-theme=dark]_&]:bg-[#101e18]">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                  Waktu Pengambilan
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <Calendar size={14} className="text-sreang-green [[data-theme=dark]_&]:text-[#f2c230]" />
                  {formatDateIndo(order.pickupDate)}
                </div>
                <div className="mt-1 flex items-center gap-2 text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                  <Clock size={14} />
                  {order.pickupTime} WIB
                </div>
              </div>

              <div className="rounded-xl border border-[#dde6e1] bg-[#f7faf8] p-3.5 text-xs [[data-theme=dark]_&]:border-[#284236] [[data-theme=dark]_&]:bg-[#101e18]">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                  <StickyNote size={13} />
                  Catatan / Kartu Ucapan
                </div>
                <p className="leading-relaxed">
                  {order.notes?.trim() || '-'}
                </p>
              </div>
            </div>

            {/* Ringkasan Harga */}
            <div className="rounded-xl border border-[#dde6e1] bg-[#f7faf8] p-4 text-xs [[data-theme=dark]_&]:border-[#284236] [[data-theme=dark]_&]:bg-[#101e18]">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                <Receipt size={13} />
                Ringkasan Pembayaran
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sreang-muted [[data-theme=dark]_&]:text-[#a9bdb3]">
                  <span>Subtotal</span>
                  <span>{formatRupiah(order.subtotal || order.totalPrice)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 [[data-theme=dark]_&]:text-emerald-400">
                    <span>Diskon ({order.promoCode || 'Promo'})</span>
                    <span>-{formatRupiah(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-dashed border-[#dde6e1] pt-2 text-sm font-bold [[data-theme=dark]_&]:border-[#284236]">
                  <span>Total Bayar</span>
                  <span className="text-sreang-green [[data-theme=dark]_&]:text-[#f2c230]">
                    {formatRupiah(order.totalPrice)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full bg-[#f2c230] px-6 py-2 text-xs font-bold text-[#143a2a] transition hover:brightness-95"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
