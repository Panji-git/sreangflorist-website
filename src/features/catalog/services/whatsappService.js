import { formatDateIndo, formatRupiah } from '../../../shared/utils/formatters';

export function buildOrderWhatsAppUrl(whatsappNumber, order) {
  const pricingText =
    order.pricingMode === 'budget'
      ? `Custom Budget (${formatRupiah(order.customBudget)} All-in)`
      : `Ukuran Standar (${order.sizeLabel})`;

  const message = [
    `Halo Admin Sreang Florist! Saya ingin memesan buket bunga:`,
    ``,
    order.id ? `*No. Pesanan:* ${order.id}` : null,
    `*Pemesan:* ${order.customerName}`,
    `*Model Buket:* ${order.modelName}`,
    `*Jenis Wrap:* ${order.wrapName}`,
    `*Jenis Bunga:* ${order.flowersSummary || 'Mix Bebas'}`,
    order.arrangementNote
      ? `*Ringkasan Rangkaian:* ${order.arrangementNote}`
      : null,
    `*Pilihan Harga:* ${pricingText}`,
    `*Waktu Pengambilan:* ${formatDateIndo(order.pickupDate)} pukul ${order.pickupTime} WIB`,
    order.discountAmount > 0
      ? `*Subtotal:* ${formatRupiah(order.subtotal)}\n*Potongan Promo (${order.promoCode}):* -${formatRupiah(order.discountAmount)}`
      : null,
    `*Total Estimasi:* ${formatRupiah(order.totalPrice)}`,
    `*Catatan:* ${order.notes?.trim() ? order.notes.trim() : '-'}`,
    ``,
    `Mohon konfirmasinya ya, terima kasih!`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
