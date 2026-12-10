import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Edit2, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { useApp } from '../../../context/useApp';
import { formatRupiah } from '../../../shared/utils/formatters';
import { uploadProductImageToSupabase } from '../../../services/supabaseDataService';
import RupiahInput from '../../../components/RupiahInput';
import ConfirmModal from '../../../components/ConfirmModal';

const SECTIONS = [
  { key: 'katalog', label: 'Kategori Katalog', desc: 'Kelola kategori katalog utama seperti Buket Bunga, Bunga Meja, dll.' },
  { key: 'paket', label: 'Paket Jadi', desc: 'Kelola paket buket siap pilih dan mapping atributnya' },
  { key: 'model', label: 'Model Buket', desc: 'Kelola pilihan bentuk/style buket untuk kustom' },
  { key: 'wrap', label: 'Jenis Wrap', desc: 'Kelola pilihan bahan pembungkus (wrap) buket' },
  { key: 'bunga', label: 'Jenis Bunga', desc: 'Kelola daftar bunga, harga per tangkai, dan gambar' },
  { key: 'ukuran', label: 'Ukuran Buket', desc: 'Kelola tier ukuran (S, M, L, XL), harga, dan batas tangkai' },
];

const INITIAL_FORMS = {
  katalog: {
    id: '',
    name: '',
    description: '',
    imageUrl: '',
    supportsReadyPackage: true,
    supportsCustom: false,
    sortOrder: 0,
    isActive: true,
  },
  paket: {
    name: '',
    style: 'Cone Style',
    wrapName: 'Cellophane Transparan',
    sizeTier: 'M',
    jenisBungaText: 'Mix Bebas',
    price: 50000,
    description: '',
    imageUrl: '',
    isAvailable: true,
    isFavorite: false,
  },
  model: {
    name: '',
    basePrice: 0,
    description: '',
    imageUrl: '',
    isAvailable: true,
    isFavorite: false,
  },
  wrap: {
    name: '',
    note: '',
    imageUrl: '',
    isAvailable: true,
  },
  bunga: {
    name: '',
    pricePerStem: 5000,
    imageUrl: '',
    isMix: false,
    isAvailable: true,
  },
  ukuran: {
    id: '',
    label: '',
    name: '',
    priceDelta: 50000,
    minStems: 5,
    maxStems: '',
    detail: '',
  },
};

function ImageThumb({ src, alt }) {
  return (
    <div className="grid aspect-[3/4] w-14 place-items-center overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--page)] text-[10px] text-[var(--ink-muted)]">
      {src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <span>No Img</span>
      )}
    </div>
  );
}

function StatusButton({ active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
        active
          ? 'bg-emerald-600/15 text-emerald-800 [[data-theme=dark]_&]:text-emerald-300'
          : 'bg-rose-600/15 text-rose-700 [[data-theme=dark]_&]:text-rose-300'
      }`}
    >
      {active ? 'Tersedia' : 'Habis'}
    </button>
  );
}

const inputCls =
  'w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none';

export default function AdminProductsPage() {
  const { section = 'paket' } = useParams();
  const activeMeta = SECTIONS.find((s) => s.key === section);

  const {
    katalog,
    packages,
    models,
    wraps,
    flowers,
    sizes,
    isLoadingInitial,
    addKatalog,
    updateKatalog,
    deleteKatalog,
    toggleKatalogActive,
    addPackage,
    updatePackage,
    deletePackage,
    togglePackageAvailable,
    togglePackageFavorite,
    addModel,
    updateModel,
    deleteModel,
    toggleModelAvailable,
    toggleModelFavorite,
    addWrap,
    updateWrap,
    deleteWrap,
    toggleWrapAvailable,
    addFlower,
    updateFlower,
    deleteFlower,
    addSize,
    updateSize,
    deleteSize,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [form, setForm] = useState(INITIAL_FORMS.paket);

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const { url } = await uploadProductImageToSupabase(file, section);
      setForm((p) => ({ ...p, imageUrl: url }));
    } finally {
      setUploadingImage(false);
    }
  };

  if (!activeMeta) {
    return <Navigate to="/admin/produk/paket" replace />;
  }

  const openCreate = () => {
    setEditingItem(null);
    setForm(INITIAL_FORMS[section]);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    if (section === 'katalog') {
      setForm({
        id: item.id,
        name: item.name,
        description: item.description || '',
        imageUrl: item.imageUrl || '',
        supportsReadyPackage: item.supportsReadyPackage !== false,
        supportsCustom: Boolean(item.supportsCustom),
        sortOrder: item.sortOrder ?? 0,
        isActive: item.isActive !== false,
      });
    } else if (section === 'paket') {
      setForm({
        name: item.name,
        style: item.style || 'Cone Style',
        wrapName: item.wrapName || 'Cellophane Transparan',
        sizeTier: item.sizeTier || 'M',
        jenisBungaText: Array.isArray(item.jenisBunga)
          ? item.jenisBunga.join(', ')
          : 'Mix Bebas',
        price: item.price || 0,
        description: item.description || '',
        imageUrl: item.imageUrl || '',
        isAvailable: item.isAvailable !== false,
        isFavorite: Boolean(item.isFavorite),
      });
    } else if (section === 'model') {
      setForm({
        name: item.name,
        basePrice: item.basePrice || 0,
        description: item.description || '',
        imageUrl: item.imageUrl || '',
        isAvailable: item.isAvailable !== false,
        isFavorite: Boolean(item.isFavorite),
      });
    } else if (section === 'wrap') {
      setForm({
        name: item.name,
        note: item.note || '',
        imageUrl: item.imageUrl || '',
        isAvailable: item.isAvailable !== false,
      });
    } else if (section === 'bunga') {
      setForm({
        name: item.name,
        pricePerStem: item.pricePerStem || 0,
        imageUrl: item.imageUrl || '',
        isMix: Boolean(item.isMix),
        isAvailable: item.isAvailable !== false,
      });
    } else if (section === 'ukuran') {
      setForm({
        id: item.id,
        label: item.label,
        name: item.name,
        priceDelta: item.priceDelta || 0,
        minStems: item.minStems ?? 0,
        maxStems: item.maxStems ?? '',
        detail: item.detail || '',
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (section === 'katalog') {
      if (editingItem) await updateKatalog(editingItem.id, form);
      else await addKatalog(form);
    } else if (section === 'paket') {
      const jenisBunga = form.jenisBungaText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = { ...form, jenisBunga };
      if (editingItem) await updatePackage(editingItem.id, payload);
      else await addPackage(payload);
    } else if (section === 'model') {
      if (editingItem) await updateModel(editingItem.id, form);
      else await addModel(form);
    } else if (section === 'wrap') {
      if (editingItem) await updateWrap(editingItem.id, form);
      else await addWrap(form);
    } else if (section === 'bunga') {
      if (editingItem) await updateFlower(editingItem.id, form);
      else await addFlower(form);
    } else if (section === 'ukuran') {
      if (editingItem) await updateSize(editingItem.id, form);
      else await addSize(form);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    if (section === 'katalog') await deleteKatalog(deletingItem.id);
    else if (section === 'paket') await deletePackage(deletingItem.id);
    else if (section === 'model') await deleteModel(deletingItem.id);
    else if (section === 'wrap') await deleteWrap(deletingItem.id);
    else if (section === 'bunga') await deleteFlower(deletingItem.id);
    else if (section === 'ukuran') await deleteSize(deletingItem.id);
    setDeletingItem(null);
  };

  const renderActions = (item) => (
    <div className="flex justify-end gap-2">
      <button
        type="button"
        onClick={() => openEdit(item)}
        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230]"
      >
        <Edit2 size={13} />
        Edit
      </button>
      <button
        type="button"
        onClick={() => setDeletingItem(item)}
        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/10"
      >
        <Trash2 size={13} />
        Hapus
      </button>
    </div>
  );

  return (
    <section className="py-2">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Produk — {activeMeta.label}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{activeMeta.desc}</p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f2c230] px-5 py-2.5 text-sm font-bold text-[#143a2a] transition hover:brightness-95"
        >
          <Plus size={16} />
          Tambah {activeMeta.label}
        </button>
      </div>

      {/* Submenu tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <Link
            key={s.key}
            to={`/admin/produk/${s.key}`}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              s.key === section
                ? 'bg-[#143a2a] text-white'
                : 'border border-[var(--line)] bg-[var(--card)] text-[var(--ink-muted)] hover:border-[#f2c230]'
            }`}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="admin-panel overflow-x-auto">
        {isLoadingInitial ? (
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)]">
                <th className="px-4 py-3"><div className="h-3.5 w-10 animate-pulse rounded bg-[var(--line)]" /></th>
                <th className="px-4 py-3"><div className="h-3.5 w-28 animate-pulse rounded bg-[var(--line)]" /></th>
                <th className="px-4 py-3"><div className="h-3.5 w-24 animate-pulse rounded bg-[var(--line)]" /></th>
                <th className="px-4 py-3"><div className="h-3.5 w-16 animate-pulse rounded bg-[var(--line)]" /></th>
                <th className="px-4 py-3 text-right"><div className="ml-auto h-3.5 w-12 animate-pulse rounded bg-[var(--line)]" /></th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4].map((n) => (
                <tr key={n} className="animate-pulse border-t border-[var(--line)]">
                  <td className="px-4 py-3">
                    {section !== 'ukuran' && section !== 'katalog' ? (
                      <div className="aspect-[3/4] w-14 rounded-lg bg-[var(--page)]" />
                    ) : (
                      <div className="h-5 w-12 rounded bg-[var(--line)]" />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="mb-1.5 h-4 w-40 rounded bg-[var(--line)]" />
                    <div className="h-3 w-56 rounded bg-[var(--line)]" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-4 w-24 rounded bg-[var(--line)]" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-6 w-20 rounded-full bg-[var(--line)]" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <div className="h-7 w-14 rounded-lg bg-[var(--line)]" />
                      <div className="h-7 w-14 rounded-lg bg-[var(--line)]" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
        <>
        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {section === 'katalog' &&
            katalog.map((kat) => (
              <div
                key={kat.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4 text-sm"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs text-[var(--ink-muted)]">{kat.id}</div>
                    <div className="font-semibold text-[var(--ink)]">{kat.name}</div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      {kat.description || '-'}
                    </div>
                  </div>
                  <StatusButton
                    active={kat.isActive !== false}
                    onClick={() => toggleKatalogActive(kat.id)}
                  />
                </div>
                <div className="mb-3 flex items-center justify-between border-t border-[var(--line)] pt-2 text-xs text-[var(--ink-muted)]">
                  <span>
                    {[
                      kat.supportsReadyPackage ? 'Paket Jadi' : null,
                      kat.supportsCustom ? 'Kustom' : null,
                    ]
                      .filter(Boolean)
                      .join(' • ') || '-'}
                  </span>
                  <span>Urutan: {kat.sortOrder}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(kat)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(kat)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-[var(--card)] px-3 py-2 text-xs font-medium text-rose-500"
                  >
                    <Trash2 size={13} />
                    Hapus
                  </button>
                </div>
              </div>
            ))}

          {section === 'paket' &&
            packages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4 text-sm"
              >
                <div className="mb-2.5 flex items-start gap-3">
                  <ImageThumb src={pkg.imageUrl} alt={pkg.name} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[var(--ink)]">{pkg.name}</div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {pkg.style} • {pkg.wrapName} • Size {pkg.sizeTier}
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-bold text-[var(--sb-highlight)]">
                        {formatRupiah(pkg.price)}
                      </span>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        Terjual: {pkg.totalSold || 0}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mb-3 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-2.5">
                  <StatusButton
                    active={pkg.isAvailable !== false}
                    onClick={() => togglePackageAvailable(pkg.id)}
                  />
                  <button
                    type="button"
                    onClick={() => togglePackageFavorite(pkg.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                      pkg.isFavorite
                        ? 'bg-amber-400/25 text-amber-800 [[data-theme=dark]_&]:text-amber-300'
                        : 'border border-[var(--line)] text-[var(--ink-muted)]'
                    }`}
                  >
                    <Star size={12} className={pkg.isFavorite ? 'fill-current' : ''} />
                    {pkg.isFavorite ? 'Favorit' : 'Biasa'}
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(pkg)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-[var(--card)] px-3 py-2 text-xs font-medium text-rose-500"
                  >
                    <Trash2 size={13} />
                    Hapus
                  </button>
                </div>
              </div>
            ))}

          {section === 'model' &&
            models.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4 text-sm"
              >
                <div className="mb-2.5 flex items-start gap-3">
                  <ImageThumb src={m.imageUrl} alt={m.name} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[var(--ink)]">{m.name}</div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      {m.description || '-'}
                    </div>
                    <div className="mt-1 text-[11px] text-[var(--ink-muted)]">
                      Terjual: {m.totalSold || 0}
                    </div>
                  </div>
                </div>
                <div className="mb-3 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-2.5">
                  <StatusButton
                    active={m.isAvailable !== false}
                    onClick={() => toggleModelAvailable(m.id)}
                  />
                  <button
                    type="button"
                    onClick={() => toggleModelFavorite(m.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                      m.isFavorite
                        ? 'bg-amber-400/25 text-amber-800 [[data-theme=dark]_&]:text-amber-300'
                        : 'border border-[var(--line)] text-[var(--ink-muted)]'
                    }`}
                  >
                    <Star size={12} className={m.isFavorite ? 'fill-current' : ''} />
                    {m.isFavorite ? 'Favorit' : 'Biasa'}
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(m)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-[var(--card)] px-3 py-2 text-xs font-medium text-rose-500"
                  >
                    <Trash2 size={13} />
                    Hapus
                  </button>
                </div>
              </div>
            ))}

          {section === 'wrap' &&
            wraps.map((w) => (
              <div
                key={w.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4 text-sm"
              >
                <div className="mb-2.5 flex items-start gap-3">
                  <ImageThumb src={w.imageUrl} alt={w.name} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[var(--ink)]">{w.name}</div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{w.note || '-'}</div>
                    <div className="mt-2">
                      <StatusButton
                        active={w.isAvailable !== false}
                        onClick={() => toggleWrapAvailable(w.id)}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(w)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(w)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-[var(--card)] px-3 py-2 text-xs font-medium text-rose-500"
                  >
                    <Trash2 size={13} />
                    Hapus
                  </button>
                </div>
              </div>
            ))}

          {section === 'bunga' &&
            flowers.map((f) => (
              <div
                key={f.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4 text-sm"
              >
                <div className="mb-2.5 flex items-start gap-3">
                  <ImageThumb src={f.imageUrl} alt={f.name} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[var(--ink)]">
                      {f.name}{' '}
                      {f.isMix && (
                        <span className="ml-1 rounded-full bg-sreang-mint-soft px-2 py-0.5 text-[10px] font-semibold text-sreang-green">
                          Mix
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 font-bold text-[var(--sb-highlight)]">
                      {f.isMix ? 'Fleksibel' : formatRupiah(f.pricePerStem)}
                    </div>
                    <div className="mt-2">
                      <StatusButton
                        active={f.isAvailable !== false}
                        onClick={() =>
                          updateFlower(f.id, { isAvailable: !(f.isAvailable !== false) })
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(f)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(f)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-[var(--card)] px-3 py-2 text-xs font-medium text-rose-500"
                  >
                    <Trash2 size={13} />
                    Hapus
                  </button>
                </div>
              </div>
            ))}

          {section === 'ukuran' &&
            sizes.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4 text-sm"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[var(--ink)]">
                      Size {s.label} — {s.name}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {s.maxStems ? `${s.minStems}–${s.maxStems} tangkai` : `${s.minStems}+ tangkai`}
                    </div>
                  </div>
                  <div className="font-bold text-[var(--sb-highlight)]">
                    {formatRupiah(s.priceDelta)}
                  </div>
                </div>
                <div className="mb-3 text-xs text-[var(--ink-muted)]">{s.detail || '-'}</div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--ink)]"
                  >
                    <Edit2 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(s)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-[var(--card)] px-3 py-2 text-xs font-medium text-rose-500"
                  >
                    <Trash2 size={13} />
                    Hapus
                  </button>
                </div>
              </div>
            ))}
        </div>

        <div className="hidden overflow-x-auto md:block">
        {section === 'katalog' && (
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">ID / Slug</th>
                <th className="px-4 py-3">Nama Kategori</th>
                <th className="px-4 py-3">Mode Tersedia</th>
                <th className="px-4 py-3">Urutan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {katalog.map((kat) => (
                <tr key={kat.id} className="border-t border-[var(--line)] text-sm">
                  <td className="px-4 py-3 font-mono text-xs text-[var(--ink-muted)]">
                    {kat.id}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[var(--ink)]">{kat.name}</div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {kat.description || '-'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--ink-muted)]">
                    {[
                      kat.supportsReadyPackage ? 'Paket Jadi' : null,
                      kat.supportsCustom ? 'Kustom' : null,
                    ]
                      .filter(Boolean)
                      .join(' • ') || '-'}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[var(--ink)]">
                    {kat.sortOrder}
                  </td>
                  <td className="px-4 py-3">
                    <StatusButton
                      active={kat.isActive !== false}
                      onClick={() => toggleKatalogActive(kat.id)}
                    />
                  </td>
                  <td className="px-4 py-3">{renderActions(kat)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {section === 'paket' && (
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Foto</th>
                <th className="px-4 py-3">Nama Paket</th>
                <th className="px-4 py-3">Atribut (Style / Wrap / Size / Bunga)</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => (
                <tr key={pkg.id} className="border-t border-[var(--line)] text-sm">
                  <td className="px-4 py-3">
                    <ImageThumb src={pkg.imageUrl} alt={pkg.name} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[var(--ink)]">{pkg.name}</div>
                    <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      Terjual: {pkg.totalSold || 0}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--ink-muted)]">
                    {pkg.style} • {pkg.wrapName} • Size {pkg.sizeTier} •{' '}
                    {(pkg.jenisBunga || []).join(', ')}
                  </td>
                  <td className="px-4 py-3 font-bold text-[var(--sb-highlight)]">
                    {formatRupiah(pkg.price)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusButton
                        active={pkg.isAvailable !== false}
                        onClick={() => togglePackageAvailable(pkg.id)}
                      />
                      <button
                        type="button"
                        onClick={() => togglePackageFavorite(pkg.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          pkg.isFavorite
                            ? 'bg-amber-400/25 text-amber-800 [[data-theme=dark]_&]:text-amber-300'
                            : 'border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                        title="Atur label Favorit di katalog"
                      >
                        <Star size={12} className={pkg.isFavorite ? 'fill-current' : ''} />
                        {pkg.isFavorite ? 'Favorit' : 'Biasa'}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">{renderActions(pkg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {section === 'model' && (
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Foto</th>
                <th className="px-4 py-3">Nama Model</th>
                <th className="px-4 py-3">Deskripsi</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {models.map((m) => (
                <tr key={m.id} className="border-t border-[var(--line)] text-sm">
                  <td className="px-4 py-3">
                    <ImageThumb src={m.imageUrl} alt={m.name} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[var(--ink)]">{m.name}</div>
                    <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      Terjual: {m.totalSold || 0}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--ink-muted)]">
                    {m.description || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusButton
                        active={m.isAvailable !== false}
                        onClick={() => toggleModelAvailable(m.id)}
                      />
                      <button
                        type="button"
                        onClick={() => toggleModelFavorite(m.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          m.isFavorite
                            ? 'bg-amber-400/25 text-amber-800 [[data-theme=dark]_&]:text-amber-300'
                            : 'border border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                        title="Atur label Favorit di katalog"
                      >
                        <Star size={12} className={m.isFavorite ? 'fill-current' : ''} />
                        {m.isFavorite ? 'Favorit' : 'Biasa'}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">{renderActions(m)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {section === 'wrap' && (
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Foto</th>
                <th className="px-4 py-3">Nama Wrap</th>
                <th className="px-4 py-3">Catatan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {wraps.map((w) => (
                <tr key={w.id} className="border-t border-[var(--line)] text-sm">
                  <td className="px-4 py-3">
                    <ImageThumb src={w.imageUrl} alt={w.name} />
                  </td>
                  <td className="px-4 py-3 font-semibold text-[var(--ink)]">{w.name}</td>
                  <td className="px-4 py-3 text-xs text-[var(--ink-muted)]">{w.note || '-'}</td>
                  <td className="px-4 py-3">
                    <StatusButton
                      active={w.isAvailable !== false}
                      onClick={() => toggleWrapAvailable(w.id)}
                    />
                  </td>
                  <td className="px-4 py-3">{renderActions(w)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {section === 'bunga' && (
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Foto</th>
                <th className="px-4 py-3">Nama Bunga</th>
                <th className="px-4 py-3">Harga / Tangkai</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {flowers.map((f) => (
                <tr key={f.id} className="border-t border-[var(--line)] text-sm">
                  <td className="px-4 py-3">
                    <ImageThumb src={f.imageUrl} alt={f.name} />
                  </td>
                  <td className="px-4 py-3 font-semibold text-[var(--ink)]">
                    {f.name}{' '}
                    {f.isMix && (
                      <span className="ml-1.5 rounded-full bg-sreang-mint-soft px-2 py-0.5 text-[10px] font-semibold text-sreang-green">
                        Mix
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-bold text-[var(--sb-highlight)]">
                    {f.isMix ? 'Fleksibel' : formatRupiah(f.pricePerStem)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusButton
                      active={f.isAvailable !== false}
                      onClick={() =>
                        updateFlower(f.id, { isAvailable: !(f.isAvailable !== false) })
                      }
                    />
                  </td>
                  <td className="px-4 py-3">{renderActions(f)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {section === 'ukuran' && (
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Ukuran</th>
                <th className="px-4 py-3">Tangkai</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Keterangan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((s) => (
                <tr key={s.id} className="border-t border-[var(--line)] text-sm">
                  <td className="px-4 py-3 font-bold text-[var(--ink)]">{s.label}</td>
                  <td className="px-4 py-3 font-semibold text-[var(--ink)]">{s.name}</td>
                  <td className="px-4 py-3 text-xs text-[var(--ink-muted)]">
                    {s.maxStems ? `${s.minStems}–${s.maxStems} tangkai` : `${s.minStems}+ tangkai`}
                  </td>
                  <td className="px-4 py-3 font-bold text-[var(--sb-highlight)]">
                    {formatRupiah(s.priceDelta)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--ink-muted)]">{s.detail}</td>
                  <td className="px-4 py-3">{renderActions(s)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        </div>
        </>
        )}
      </div>

      {/* Modal Create / Edit */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink)]">
                {editingItem ? `Edit ${activeMeta.label}` : `Tambah ${activeMeta.label}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              {section === 'ukuran' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                      Kode (S/M/L/XL)
                    </label>
                    <input
                      type="text"
                      required
                      disabled={Boolean(editingItem)}
                      className={inputCls}
                      value={form.id}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          id: e.target.value.toUpperCase(),
                          label: e.target.value.toUpperCase(),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                      Nama Ukuran
                    </label>
                    <input
                      type="text"
                      required
                      className={inputCls}
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              {section !== 'ukuran' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Nama
                  </label>
                  <input
                    type="text"
                    required
                    className={inputCls}
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
              )}

              {section === 'paket' && (
                <>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                        Style
                      </label>
                      <input
                        type="text"
                        required
                        className={inputCls}
                        value={form.style}
                        onChange={(e) => setForm((p) => ({ ...p, style: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                        Wrap
                      </label>
                      <input
                        type="text"
                        required
                        className={inputCls}
                        value={form.wrapName}
                        onChange={(e) => setForm((p) => ({ ...p, wrapName: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                        Size Tier
                      </label>
                      <input
                        type="text"
                        required
                        className={inputCls}
                        value={form.sizeTier}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, sizeTier: e.target.value.toUpperCase() }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                        Jenis Bunga (pisahkan koma)
                      </label>
                      <input
                        type="text"
                        required
                        className={inputCls}
                        value={form.jenisBungaText}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, jenisBungaText: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                        Harga (Rp)
                      </label>
                      <RupiahInput
                        className={inputCls}
                        value={form.price}
                        onValueChange={(v) => setForm((p) => ({ ...p, price: v }))}
                      />
                    </div>
                  </div>
                </>
              )}

              {section === 'bunga' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Harga per Tangkai (Rp)
                  </label>
                  <RupiahInput
                    className={inputCls}
                    value={form.pricePerStem}
                    onValueChange={(v) => setForm((p) => ({ ...p, pricePerStem: v }))}
                  />
                </div>
              )}

              {section === 'ukuran' && (
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                      Harga (Rp)
                    </label>
                    <RupiahInput
                      className={inputCls}
                      value={form.priceDelta}
                      onValueChange={(v) => setForm((p) => ({ ...p, priceDelta: v }))}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                      Min Tangkai
                    </label>
                    <input
                      type="number"
                      className={inputCls}
                      value={form.minStems}
                      onChange={(e) => setForm((p) => ({ ...p, minStems: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                      Max Tangkai
                    </label>
                    <input
                      type="number"
                      placeholder="Kosongkan = ∞"
                      className={inputCls}
                      value={form.maxStems}
                      onChange={(e) => setForm((p) => ({ ...p, maxStems: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              {section === 'katalog' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                        ID / Slug (cth. bunga-meja)
                      </label>
                      <input
                        type="text"
                        required
                        disabled={Boolean(editingItem)}
                        placeholder="bunga-meja"
                        className={inputCls}
                        value={form.id}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            id: e.target.value.toLowerCase().replace(/\s+/g, '-'),
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                        Urutan Tampil
                      </label>
                      <input
                        type="number"
                        className={inputCls}
                        value={form.sortOrder}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, sortOrder: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-[var(--ink)]">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(form.supportsReadyPackage)}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            supportsReadyPackage: e.target.checked,
                          }))
                        }
                      />
                      Bisa Beli Jadi
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(form.supportsCustom)}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            supportsCustom: e.target.checked,
                          }))
                        }
                      />
                      Bisa Custom Rangkaian
                    </label>
                  </div>
                </>
              )}

              {(section === 'paket' || section === 'model' || section === 'wrap' || section === 'bunga') && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]">
                    Gambar Produk (Rasio 3:4)
                  </label>
                  <div className="flex items-start gap-4">
                    <div className="grid aspect-[3/4] w-28 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--page)] text-xs text-[var(--ink-muted)]">
                      {form.imageUrl ? (
                        <img
                          src={form.imageUrl}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>3:4</span>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#f2c230]/50 bg-[#f2c230]/15 px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:bg-[#f2c230]/25">
                        <Upload size={14} />
                        {uploadingImage ? 'Mengunggah...' : 'Upload Gambar'}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingImage}
                          className="hidden"
                          onChange={handleImageFileChange}
                        />
                      </label>
                      <input
                        type="text"
                        placeholder="Atau tempel URL gambar (https://...)"
                        className={inputCls}
                        value={form.imageUrl}
                        onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              )}

              {(section === 'katalog' || section === 'paket' || section === 'model' || section === 'wrap' || section === 'ukuran') && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    {section === 'wrap' ? 'Catatan' : section === 'ukuran' ? 'Keterangan' : 'Deskripsi'}
                  </label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={
                      section === 'wrap'
                        ? form.note
                        : section === 'ukuran'
                          ? form.detail
                          : form.description
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((p) =>
                        section === 'wrap'
                          ? { ...p, note: val }
                          : section === 'ukuran'
                            ? { ...p, detail: val }
                            : { ...p, description: val }
                      );
                    }}
                  />
                </div>
              )}

              {(section === 'paket' || section === 'model') && (
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isFavorite)}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, isFavorite: e.target.checked }))
                    }
                  />
                  Tampilkan label Favorit di katalog customer
                </label>
              )}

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
                  className="cursor-pointer rounded-full bg-[#f2c230] px-5 py-2 text-xs font-bold text-[#143a2a]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingItem)}
        title={`Hapus ${activeMeta.label}?`}
        description={`Item "${deletingItem?.name}" akan dihapus permanen.`}
        confirmLabel="Ya, Hapus"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingItem(null)}
      />
    </section>
  );
}
