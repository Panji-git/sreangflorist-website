import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, ExternalLink, Loader2, MessageCircle, XCircle } from 'lucide-react';
import { formatRupiah } from '../../../shared/utils/formatters';

export default function OrderConfirmWhatsAppModal({
    pendingOrder,
    isSaving,
    error,
    onConfirmSent,
    onCancel,
}) {
    const confirmBtnRef = useRef(null);

    useEffect(() => {
        if (!pendingOrder) return undefined;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
            }
        };
        window.addEventListener('keydown', handleKeyDown, true);

        return () => {
            window.removeEventListener('keydown', handleKeyDown, true);
        };
    }, [pendingOrder]);

    if (!pendingOrder) return null;

    const { payload, waUrl } = pendingOrder;

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] overflow-y-auto overscroll-none bg-black/80"
            style={{ WebkitOverflowScrolling: 'touch' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="wa-confirm-title"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="w-full max-w-lg rounded-2xl border border-sreang-yellow/60 bg-white p-6 text-sreang-ink shadow-2xl sm:p-8">
                    <div className="mb-4 flex items-start gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sreang-mint-soft text-sreang-green">
                            <MessageCircle size={22} />
                        </span>
                        <div>
                            <h3 id="wa-confirm-title" className="text-lg font-bold text-sreang-green">
                                Konfirmasi Pengiriman WhatsApp
                            </h3>
                            <p className="mt-0.5 text-xs text-sreang-muted sm:text-sm">
                                Pesanan baru masuk ke Keranjang setelah pesan WhatsApp dikirim
                            </p>
                        </div>
                    </div>

                    <div className="mb-5 rounded-xl bg-sreang-cream p-4 text-sm">
                        <div className="font-semibold text-sreang-green">
                            {payload.style || payload.modelName} • {payload.wrap || payload.wrapName}
                        </div>
                        <div className="mt-1 text-xs text-sreang-muted sm:text-sm">
                            {payload.sizeLabel} • {payload.flowersSummary}
                        </div>
                        <div className="mt-2 text-base font-bold text-sreang-ink">
                            Total: {formatRupiah(payload.totalPrice)}
                        </div>
                    </div>

                    <ol className="mb-5 space-y-2.5 text-xs text-sreang-muted sm:text-sm">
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

                    <div className="flex flex-col gap-3">
                        <button
                            ref={confirmBtnRef}
                            type="button"
                            onClick={onConfirmSent}
                            disabled={isSaving}
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sreang-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-sreang-green-dark disabled:cursor-not-allowed disabled:opacity-65"
                        >
                            {isSaving ? (
                                <Loader2 size={17} className="animate-spin" />
                            ) : (
                                <CheckCircle2 size={17} />
                            )}
                            {isSaving ? 'Menyimpan Pesanan...' : 'Saya Sudah Mengirim Pesan'}
                        </button>

                        <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-sreang-green bg-sreang-mint-soft/20 px-5 py-2.5 text-sm font-semibold text-sreang-green transition hover:bg-sreang-mint-soft"
                        >
                            <ExternalLink size={15} />
                            Buka Ulang WhatsApp
                        </a>

                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isSaving}
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-rose-500/50 bg-rose-500/15 px-5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 [[data-theme=dark]_&]:text-rose-300 [[data-theme=dark]_&]:hover:text-white"
                        >
                            <XCircle size={15} />
                            Batal (Jangan Simpan Pesanan)
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
