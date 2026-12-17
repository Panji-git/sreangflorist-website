import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, MessageCircle, ShoppingBag, Calendar, Clock, Search } from 'lucide-react';
import { useApp } from '../context/useApp';
import { formatRupiah, formatDateIndo } from '../shared/utils/formatters';
import BouquetIllustration from '../components/BouquetIllustration';
import OrderStatusBadge from '../components/OrderStatusBadge';

export default function CartPage() {
  const {
    customerOrders,
    user,
    models,
    wraps,
    packages,
    storeSettings,
    findOrderByNumber,
    updateOrder,
    showToast,
  } = useApp();

  const [orderQuery, setOrderQuery] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [orderSearched, setOrderSearched] = useState(false);
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);

  const handleConfirmOrder = async (order) => {
    if (confirmingOrderId) return;
    setConfirmingOrderId(order.id);
    try {
      const marker = '[Dikonfirmasi Customer]';
      const existingNotes = (order.notes || '').trim();
      const nextNotes = existingNotes.includes(marker)
        ? existingNotes
        : existingNotes
          ? `${existingNotes} ${marker}`
          : marker;
      const ok = await updateOrder(order.id, { notes: nextNotes });
      if (ok) {
        showToast(
          `Pesanan ${order.id} berhasil dikonfirmasi! Menunggu diproses admin.`,
          'success'
        );
      }
    } finally {
      setConfirmingOrderId(null);
    }
  };

  const buildSingleOrderWaUrl = (order) => {
    const text = `Halo Admin ${storeSettings.name}, saya ${
      user?.fullName || user?.username || 'Pelanggan'
    } ingin mengonfirmasi pesanan ${order.id}: ${order.modelName} (${order.wrapName}, ${order.sizeLabel}) - Total ${formatRupiah(order.totalPrice)}.`;
    return `https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const handleTrackOrder = (e) => {
    e.preventDefault();
    setOrderSearched(true);
    setTrackedOrder(findOrderByNumber(orderQuery));
  };

  const buildAdminWaUrl = () => {
    const summary = customerOrders
      .slice(0, 5)
      .map(
        (o) =>
          `- ${o.id}: ${o.modelName} (${o.wrapName}, ${o.sizeLabel}) - ${formatRupiah(o.totalPrice)} [${o.status}]`
      )
      .join('\n');

    const text = `Halo Admin ${storeSettings.name}, saya ${
      user?.fullName || user?.username || 'Pelanggan'
    } ingin menanyakan pesanan saya:\n\n${summary}`;
    return `https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section className="min-h-[calc(100vh-72px)] py-12 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-sreang-green sm:text-3xl">
              Pesanan Anda
            </h1>
            <p className="mt-1 text-sm text-sreang-muted">
              Pantau detail kustomisasi, waktu pengambilan, dan status pesanan Anda.
            </p>
          </div>
          <Link
            to="/katalog"
            className="rounded-full border-2 border-sreang-green px-4 py-2 text-xs font-semibold text-sreang-green transition hover:bg-sreang-green hover:text-white"
          >
            + Tambah Pesanan
          </Link>
        </div>

        {/* Lacak Nomor Pesanan (SRG-0001) */}
        <form
          onSubmit={handleTrackOrder}
          className="mb-6 rounded-2xl border border-[#DDE6E1] bg-white p-4 shadow-sm"
        >
          <label
            htmlFor="order-number-search"
            className="mb-2 block text-xs font-semibold text-sreang-green"
          >
            Lacak Status Pesanan dengan Nomor Pesanan (contoh: SRG-0001)
          </label>
          <div className="flex flex-wrap gap-2.5">
            <div className="relative min-w-48 flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sreang-muted"
              />
              <input
                id="order-number-search"
                type="text"
                className="w-full rounded-xl border border-[#D6E0DB] bg-white py-2.5 pl-10 pr-3.5 text-sm uppercase text-sreang-ink focus:border-sreang-green focus:outline-none"
                placeholder="Masukkan nomor pesanan (mis. SRG-0001)..."
                value={orderQuery}
                onChange={(e) => {
                  setOrderQuery(e.target.value);
                  if (!e.target.value.trim()) {
                    setOrderSearched(false);
                    setTrackedOrder(null);
                  }
                }}
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-sreang-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sreang-green-dark"
            >
              Lacak Pesanan
            </button>
          </div>

          {orderSearched && (
            <div className="mt-3 border-t border-dashed border-[#DDE6E1] pt-3">
              {trackedOrder ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <strong className="text-sreang-green">{trackedOrder.id}</strong>{' '}
                    — {trackedOrder.modelName} ({trackedOrder.wrapName}) •{' '}
                    <strong>{formatRupiah(trackedOrder.totalPrice)}</strong>
                  </div>
                  <OrderStatusBadge status={trackedOrder.status} />
                </div>
              ) : (
                <p className="text-xs font-medium text-rose-600">
                  Nomor pesanan &ldquo;{orderQuery}&rdquo; tidak ditemukan.
                </p>
              )}
            </div>
          )}
        </form>

        {customerOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#DDE6E1] bg-white px-6 py-14 text-center">
            <ShoppingBag size={42} className="mx-auto mb-3 text-sreang-green" />
            <h2 className="mb-2 text-xl font-bold">Keranjang Masih Kosong</h2>
            <p className="mb-5 text-sm text-sreang-muted">
              Yuk pilih model buket favoritmu dan sesuaikan dengan keinginanmu!
            </p>
            <Link
              to="/katalog"
              className="inline-flex rounded-full bg-sreang-green px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-sreang-green-dark"
            >
              Jelajahi Katalog
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {customerOrders.map((order) => {
                const model =
                  [...models, ...packages].find((m) => m.id === order.modelId) ||
                  models[0];
                const wrap =
                  wraps.find((w) => w.id === order.wrapId) || wraps[0];
                const isWaitingConfirmation = order.status === 'Menunggu Konfirmasi';
                const isCustomerConfirmed = (order.notes || '').includes(
                  '[Dikonfirmasi Customer]'
                );
                const cleanNotes = (order.notes || '')
                  .replace('[Dikonfirmasi Customer]', '')
                  .trim();

                return (
                  <article
                    key={order.id}
                    className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-sreang-green bg-white p-5 shadow-sm md:grid-cols-[1fr_auto]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-sreang-yellow bg-sreang-cream">
                        {model?.imageUrl ? (
                          <img
                            src={model.imageUrl}
                            alt={model.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <BouquetIllustration
                            petalColor={model?.petalColor}
                            accentColor={model?.accentColor}
                            wrapColor={wrap?.swatch}
                            size={68}
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-sreang-muted">
                            {order.id}
                          </span>
                          <OrderStatusBadge status={order.status} />
                          {isWaitingConfirmation && isCustomerConfirmed && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                              <CheckCircle2 size={12} />
                              Sudah Dikonfirmasi
                            </span>
                          )}
                        </div>

                        <div className="mb-2 flex flex-wrap gap-2">
                          <span className="inline-flex items-center rounded-full bg-sreang-green px-3.5 py-1 text-xs font-medium text-white">
                            {order.modelName}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-sreang-green px-3.5 py-1 text-xs font-medium text-white">
                            {order.wrapName}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-sreang-green px-3.5 py-1 text-xs font-medium text-white">
                            {order.pricingMode === 'budget'
                              ? `Budget ${formatRupiah(order.customBudget)}`
                              : order.sizeLabel}
                          </span>
                          {order.flowersSummary && (
                            <span className="inline-flex items-center rounded-full bg-sreang-mint-soft px-3.5 py-1 text-xs font-medium text-sreang-green">
                              {order.flowersSummary}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-sreang-green">
                            {formatRupiah(order.totalPrice)}
                          </span>
                          {order.discountAmount > 0 && (
                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                              Hemat {formatRupiah(order.discountAmount)} ({order.promoCode})
                            </span>
                          )}
                        </div>

                        {cleanNotes && (
                          <p className="mt-1 text-xs text-sreang-muted">
                            Catatan: {cleanNotes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-row flex-wrap gap-2 border-t border-dashed border-[#D3E0DA] pt-3 md:min-w-52 md:flex-col md:border-l md:border-t-0 md:pl-5 md:pt-0">
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sreang-green px-3.5 py-1.5 text-xs font-medium text-white">
                        <Calendar size={13} />
                        {formatDateIndo(order.pickupDate)}
                      </span>
                      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sreang-green px-3.5 py-1.5 text-xs font-medium text-white">
                        <Clock size={13} />
                        {order.pickupTime} WIB
                      </span>

                      {isWaitingConfirmation && !isCustomerConfirmed && (
                        <div className="mt-1 flex w-full flex-wrap gap-2 md:flex-col">
                          <button
                            type="button"
                            onClick={() => handleConfirmOrder(order)}
                            disabled={confirmingOrderId === order.id}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-sreang-yellow px-4 py-2 text-xs font-bold text-sreang-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-65"
                          >
                            {confirmingOrderId === order.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                            {confirmingOrderId === order.id
                              ? 'Mengonfirmasi...'
                              : 'Konfirmasi Pesanan'}
                          </button>
                          <a
                            href={buildSingleOrderWaUrl(order)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-sreang-green px-4 py-1.5 text-xs font-semibold text-sreang-green transition hover:bg-sreang-mint-soft"
                          >
                            <MessageCircle size={13} />
                            Chat Admin
                          </a>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-9 text-center">
              <a
                href={buildAdminWaUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-w-72 items-center justify-center gap-2 rounded-full bg-sreang-green px-8 py-3.5 text-base font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-sreang-green-dark"
              >
                <MessageCircle size={18} />
                Hubungi Admin
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
