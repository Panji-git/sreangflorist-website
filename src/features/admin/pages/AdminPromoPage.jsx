import { useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import { useApp } from '../../../context/useApp';
import { formatRupiah, parseDigits } from '../../../shared/utils/formatters';
import ConfirmModal from '../../../components/ConfirmModal';
import RupiahInput from '../../../components/RupiahInput';

const EMPTY_PROMO = {
  code: '',
  title: '',
  description: '',
  discountType: 'nominal',
  discountValue: '10000',
  minOrder: '0',
  isActive: true,
};

export default function AdminPromoPage() {
  const { promos, addPromo, updatePromo, deletePromo } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [deletingPromo, setDeletingPromo] = useState(null);
  const [promoForm, setPromoForm] = useState(EMPTY_PROMO);

  const openCreate = () => {
    setEditingPromo(null);
    setPromoForm(EMPTY_PROMO);
    setModalOpen(true);
  };

  const openEdit = (promo) => {
    setEditingPromo(promo);
    setPromoForm({
      code: promo.code,
      title: promo.title,
      description: promo.description || '',
      discountType: promo.discountType,
      discountValue: String(promo.discountValue),
      minOrder: String(promo.minOrder || 0),
      isActive: promo.isActive,
    });
    setModalOpen(true);
  };

  const handleSavePromo = (e) => {
    e.preventDefault();
    if (!promoForm.code.trim() || !promoForm.title.trim()) return;
    if (editingPromo) {
      updatePromo(editingPromo.id, promoForm);
    } else {
      addPromo(promoForm);
    }
    setModalOpen(false);
  };

  return (
    <section className="py-2">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Promo & Potongan Harga
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Atur kode promo, tipe potongan (nominal/persen), dan status aktif untuk katalog
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="cursor-pointer rounded-full bg-[#f2c230] px-5 py-2.5 text-sm font-semibold text-[#1f3d32] transition hover:brightness-95"
        >
          + Tambah Promo
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {promos.map((promo) => (
          <div
            key={promo.id}
            className="admin-panel flex flex-col justify-between"
          >
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#f2c230] px-3 py-1 text-xs font-bold text-[#1f3d32]">
                  {promo.code}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updatePromo(promo.id, { isActive: !promo.isActive })
                  }
                  className={`cursor-pointer rounded-full px-3 py-0.5 text-xs font-semibold ${
                    promo.isActive
                      ? 'bg-emerald-500/20 text-[#86c8b0]'
                      : 'bg-slate-500/20 text-[var(--ink-muted)]'
                  }`}
                >
                  {promo.isActive ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
              <h2 className="text-lg font-bold text-[var(--ink)]">
                {promo.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                {promo.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--ink-muted)]">
                <span>
                  Potongan:{' '}
                  <strong className="text-[var(--sb-highlight)]">
                    {promo.discountType === 'percent'
                      ? `${promo.discountValue}%`
                      : formatRupiah(promo.discountValue)}
                  </strong>
                </span>
                <span>
                  Min. Order:{' '}
                  <strong className="text-[var(--ink)]">
                    {promo.minOrder > 0
                      ? formatRupiah(promo.minOrder)
                      : 'Tanpa minimal'}
                  </strong>
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-[var(--line)] pt-3">
              <button
                type="button"
                onClick={() => openEdit(promo)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--page)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[#f2c230]"
              >
                <Pencil size={13} />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeletingPromo(promo)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
              >
                <Trash2 size={13} />
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink)]">
                {editingPromo ? 'Edit Promo' : 'Tambah Promo Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePromo} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Kode Promo
                </label>
                <input
                  type="text"
                  required
                  placeholder="cth. SREANG20"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm uppercase text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={promoForm.code}
                  onChange={(e) =>
                    setPromoForm((p) => ({ ...p, code: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Judul Promo
                </label>
                <input
                  type="text"
                  required
                  placeholder="cth. Diskon Spesial Akhir Pekan"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={promoForm.title}
                  onChange={(e) =>
                    setPromoForm((p) => ({ ...p, title: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Deskripsi
                </label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={promoForm.description}
                  onChange={(e) =>
                    setPromoForm((p) => ({ ...p, description: e.target.value }))
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Tipe Potongan
                  </label>
                  <select
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                    value={promoForm.discountType}
                    onChange={(e) =>
                      setPromoForm((p) => ({ ...p, discountType: e.target.value }))
                    }
                  >
                    <option value="nominal">Nominal (Rp)</option>
                    <option value="percent">Persentase (%)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Nilai Potongan{' '}
                    {promoForm.discountType === 'nominal' ? '(Rp)' : '(%)'}
                  </label>
                  {promoForm.discountType === 'nominal' ? (
                    <RupiahInput
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                      value={promoForm.discountValue}
                      onValueChange={(num) =>
                        setPromoForm((p) => ({
                          ...p,
                          discountValue: String(num),
                        }))
                      }
                    />
                  ) : (
                    <input
                      type="text"
                      inputMode="numeric"
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                      value={promoForm.discountValue}
                      onChange={(e) =>
                        setPromoForm((p) => ({
                          ...p,
                          discountValue: parseDigits(e.target.value),
                        }))
                      }
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Minimal Order (Rp)
                </label>
                <RupiahInput
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={promoForm.minOrder}
                  onValueChange={(num) =>
                    setPromoForm((p) => ({ ...p, minOrder: String(num) }))
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-[#f2c230] px-5 py-2 text-xs font-semibold text-[#1f3d32]"
                >
                  Simpan Promo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingPromo)}
        title="Hapus Promo"
        message={
          deletingPromo
            ? `Apakah Anda yakin ingin menghapus kode promo "${deletingPromo.code}" (${deletingPromo.title})?`
            : ''
        }
        confirmLabel="Ya, Hapus Promo"
        onConfirm={() => {
          if (deletingPromo) {
            deletePromo(deletingPromo.id);
            setDeletingPromo(null);
          }
        }}
        onCancel={() => setDeletingPromo(null)}
      />
    </section>
  );
}
