import { CheckCircle2, ExternalLink, Loader2, MessageCircle, X } from 'lucide-react';
import { formatRupiah } from '../../../shared/utils/formatters';

export default function OrderConfirmWhatsAppModal({
  pendingOrder,
  isSaving,
  error,
  onConfirmSent,
  onCancel,
}) {
  if (!pendingOrder) return null;

  const { payload, waUrl } = pendingOrder;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-confirm-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-sreang-yellow/60 bg-white p-6 text-sreang-ink shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-sreang-mint-soft text-sreang-green">
              <MessageCircle size={20} />
            </span>
            <div>
              <h3 id="wa-confirm-title" className="text-base font-bold text-sreang-green">
                Konfirmasi Pengiriman WhatsApp
              </h3>
              <p className="text-xs text-sreang-muted">
                Pesanan baru masuk ke Keranjang setelah pesan WhatsApp dikirim
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            aria-label="Tutup modal"
            className="cursor-pointer rounded-lg p-1 text-sreang-muted hover:text-sreang-ink disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-sreang-cream p-3.5 text-xs">
          <div className="font-semibold text-sreang-green">
            {payload.style || payload.modelName} • {payload.wrap || payload.wrapName}
          </div>
          <div className="mt-1 text-sreang-muted">
            {payload.sizeLabel} • {payload.flowersSummary}
          </div>
          <div className="mt-1.5 font-bold text-sreang-ink">
            Total: {formatRupiah(payload.totalPrice)}
          </div>
        </div>

        <ol className="mb-4 space-y-2 text-xs text-sreang-muted">
          <li>
            <strong className="text-sreang-ink">1.</strong> Pastikan Anda sudah menekan
            tombol <strong>Kirim</strong> pada halaman WhatsApp yang terbuka.
          </li>
          <li>
            <strong className="text-sreang-ink">2.</strong> Klik tombol{' '}
            <strong>Saya Sudah Mengirim Pesan</strong> di bawah untuk menyimpan pesanan ke
            Keranjang.
          </li>
        </ol>

        {error && (
          <div className="mb-3 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onConfirmSent}
            disabled={isSaving}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sreang-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sreang-green-dark disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSaving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <CheckCircle2 size={16} />
            )}
            {isSaving ? 'Menyimpan Pesanan...' : 'Saya Sudah Mengirim Pesan'}
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-sreang-green px-5 py-2 text-xs font-semibold text-sreang-green transition hover:bg-sreang-mint-soft"
          >
            <ExternalLink size={14} />
            Buka Ulang WhatsApp
          </a>

          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="w-full cursor-pointer rounded-full py-1.5 text-xs font-medium text-sreang-muted hover:text-sreang-ink disabled:opacity-50"
          >
            Batal (Jangan Simpan Pesanan)
          </button>
        </div>
      </div>
    </div>
  );
}
