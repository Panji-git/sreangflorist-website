import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../../../context/useApp';

export default function AdminSettingsPage() {
  const { storeSettings, updateStoreSettings } = useApp();
  const [form, setForm] = useState(storeSettings);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateStoreSettings({
      ...form,
      instagramUrl: `https://www.instagram.com/${form.instagramHandle.replace(/^@/, '')}/`,
      tiktokUrl: `https://www.tiktok.com/@${form.tiktokHandle.replace(/^@/, '')}`,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Pengaturan Toko
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Perubahan di sini langsung memperbarui Footer, Kontak, dan link WhatsApp pesanan
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="admin-panel max-w-2xl space-y-4 text-sm"
      >
        {saved && (
          <div className="rounded-xl bg-emerald-500/20 px-4 py-2.5 text-xs font-semibold text-[#86c8b0]">
            Pengaturan toko berhasil diperbarui dan diterapkan ke tampilan website.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
              Nama Toko
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
              Tagline Footer
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
              value={form.tagline}
              onChange={(e) =>
                setForm((p) => ({ ...p, tagline: e.target.value }))
              }
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
            Alamat Toko
          </label>
          <input
            type="text"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
            value={form.address}
            onChange={(e) =>
              setForm((p) => ({ ...p, address: e.target.value }))
            }
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
            Jam Operasional
          </label>
          <input
            type="text"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
            value={form.hours}
            onChange={(e) => setForm((p) => ({ ...p, hours: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
              No. WhatsApp Link (format 628...)
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm((p) => ({ ...p, whatsappNumber: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
              Tampilan No. WhatsApp
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
              value={form.whatsappDisplay}
              onChange={(e) =>
                setForm((p) => ({ ...p, whatsappDisplay: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
              Handle Instagram
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
              value={form.instagramHandle}
              onChange={(e) =>
                setForm((p) => ({ ...p, instagramHandle: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
              Handle TikTok
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
              value={form.tiktokHandle}
              onChange={(e) =>
                setForm((p) => ({ ...p, tiktokHandle: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <a
            href={`https://wa.me/${form.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[#f2c230]"
          >
            <MessageCircle size={15} />
            Uji Link WhatsApp
          </a>
          <button
            type="submit"
            className="cursor-pointer rounded-full bg-[#f2c230] px-6 py-2.5 text-xs font-semibold text-[#1f3d32] transition hover:brightness-95"
          >
            Simpan Pengaturan
          </button>
        </div>
      </form>
    </section>
  );
}
