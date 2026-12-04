import { useApp } from '../../../context/useApp';
import RupiahInput from '../../../components/RupiahInput';

export default function AdminProductsPage() {
  const {
    models,
    wraps,
    packages,
    updateModelImage,
    toggleModelAvailable,
    updateWrapImage,
    toggleWrapAvailable,
    updatePackageImage,
    updatePackagePrice,
    togglePackageAvailable,
  } = useApp();

  const handleFileChange = (callback) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    callback(URL.createObjectURL(file));
  };

  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Produk
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Kelola foto preview model buket dan pilihan wrap (siap diunggah ke Supabase Storage)
        </p>
      </div>

      <div className="admin-panel mb-6">
        <h2 className="mb-4 text-base font-bold text-[var(--ink)]">
          Paket Buket Bunga (Siap Pilih)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Preview</th>
                <th className="px-4 py-3">Nama Paket</th>
                <th className="px-4 py-3">Harga Paket</th>
                <th className="px-4 py-3">Foto / URL Gambar</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => (
                <tr
                  key={pkg.id}
                  className="border-t border-[var(--line)] text-sm"
                >
                  <td className="px-4 py-3">
                    <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--page)] text-[10px] text-[var(--ink-muted)]">
                      {pkg.imageUrl ? (
                        <img
                          src={pkg.imageUrl}
                          alt={pkg.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>No Img</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[var(--ink)]">
                    {pkg.name}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[var(--ink-muted)]">Rp</span>
                      <RupiahInput
                        aria-label={`Harga ${pkg.name}`}
                        className="w-28 rounded-lg border border-[var(--line)] bg-[var(--page)] px-2.5 py-1 text-sm font-bold text-[var(--sb-highlight)] focus:border-[#f2c230] focus:outline-none"
                        value={pkg.price}
                        onValueChange={(num) => updatePackagePrice(pkg.id, num)}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="url"
                        placeholder="https://... (URL Supabase Storage)"
                        aria-label={`URL gambar ${pkg.name}`}
                        className="w-44 rounded-lg border border-[var(--line)] bg-[var(--page)] px-2.5 py-1 text-xs text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                        value={pkg.imageUrl}
                        onChange={(e) =>
                          updatePackageImage(pkg.id, e.target.value)
                        }
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--page)] px-3 py-1 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230]">
                        <span>{pkg.imageUrl ? 'Ganti' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={handleFileChange((url) =>
                            updatePackageImage(pkg.id, url)
                          )}
                        />
                      </label>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => togglePackageAvailable(pkg.id)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                        pkg.isAvailable !== false
                          ? 'bg-emerald-500/20 text-[#86c8b0]'
                          : 'bg-slate-500/20 text-[var(--ink-muted)]'
                      }`}
                    >
                      {pkg.isAvailable !== false ? 'Tersedia' : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel mb-6">
        <h2 className="mb-4 text-base font-bold text-[var(--ink)]">
          Model Buket
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Preview</th>
                <th className="px-4 py-3">Nama Model</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Foto / URL Gambar</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {models.map((model) => (
                <tr
                  key={model.id}
                  className="border-t border-[var(--line)] text-sm"
                >
                  <td className="px-4 py-3">
                    <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--page)] text-[10px] text-[var(--ink-muted)]">
                      {model.imageUrl ? (
                        <img
                          src={model.imageUrl}
                          alt={model.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>No Img</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[var(--ink)]">
                    {model.name}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--ink-muted)]">
                    {model.category}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="url"
                        placeholder="https://... (URL Supabase Storage)"
                        aria-label={`URL gambar ${model.name}`}
                        className="w-44 rounded-lg border border-[var(--line)] bg-[var(--page)] px-2.5 py-1 text-xs text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                        value={model.imageUrl}
                        onChange={(e) =>
                          updateModelImage(model.id, e.target.value)
                        }
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--page)] px-3 py-1 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230]">
                        <span>{model.imageUrl ? 'Ganti' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={handleFileChange((url) =>
                            updateModelImage(model.id, url)
                          )}
                        />
                      </label>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleModelAvailable(model.id)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                        model.isAvailable !== false
                          ? 'bg-emerald-500/20 text-[#86c8b0]'
                          : 'bg-slate-500/20 text-[var(--ink-muted)]'
                      }`}
                    >
                      {model.isAvailable !== false ? 'Tersedia' : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel">
        <h2 className="mb-4 text-base font-bold text-[var(--ink)]">
          Pilihan Wrap
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {wraps.map((wrap) => (
            <div
              key={wrap.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--page)] p-4"
            >
              <div>
                <div className="mb-3 grid h-24 w-full place-items-center overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)] text-xs text-[var(--ink-muted)]">
                  {wrap.imageUrl ? (
                    <img
                      src={wrap.imageUrl}
                      alt={wrap.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>Belum ada foto</span>
                  )}
                </div>
                <div className="font-semibold text-[var(--ink)]">
                  {wrap.name}
                </div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">
                  {wrap.note}
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2">
                <input
                  type="url"
                  placeholder="https://... (URL gambar wrap)"
                  aria-label={`URL gambar ${wrap.name}`}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--card)] px-2.5 py-1 text-xs text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={wrap.imageUrl}
                  onChange={(e) => updateWrapImage(wrap.id, e.target.value)}
                />
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--card)] px-3 py-1 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230]">
                    <span>{wrap.imageUrl ? 'Ganti' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleFileChange((url) =>
                        updateWrapImage(wrap.id, url)
                      )}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleWrapAvailable(wrap.id)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      wrap.isAvailable !== false
                        ? 'bg-emerald-500/20 text-[#86c8b0]'
                        : 'bg-slate-500/20 text-[var(--ink-muted)]'
                    }`}
                  >
                    {wrap.isAvailable !== false ? 'Tersedia' : 'Nonaktif'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
