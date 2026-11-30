import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  MessageCircle,
  Pencil,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  ACTIVE_ORDER_STATUSES,
  BOUQUET_MODELS,
  WRAP_OPTIONS,
  formatRupiah,
  parseDigits,
} from '../data/mockData';
import OrderStatusBadge from '../components/OrderStatusBadge';
import RupiahInput from '../components/RupiahInput';
import ConfirmModal from '../components/ConfirmModal';

const WEEKLY_SALES = [
  { day: 'Sen', amount: 320000, orders: 4 },
  { day: 'Sel', amount: 450000, orders: 5 },
  { day: 'Rab', amount: 280000, orders: 3 },
  { day: 'Kam', amount: 520000, orders: 6 },
  { day: 'Jum', amount: 610000, orders: 7 },
  { day: 'Sab', amount: 890000, orders: 10 },
  { day: 'Min', amount: 740000, orders: 8 },
];

const STATUS_CHART_COLORS = {
  'Menunggu Konfirmasi': '#f2c230',
  Diproses: '#60a5fa',
  'Siap Diambil': '#86c8b0',
  Selesai: '#34d399',
  Dibatalkan: '#f87171',
};

export function AdminDashboardPage() {
  const { orders } = useApp();

  const activeCount = useMemo(
    () => orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
    [orders]
  );

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Dibatalkan')
        .reduce((acc, item) => acc + Number(item.totalPrice || 0), 0),
    [orders]
  );

  const averageOrderValue = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'Dibatalkan');
    if (valid.length === 0) return 0;
    return Math.round(totalRevenue / valid.length);
  }, [orders, totalRevenue]);

  const weeklyTotal = useMemo(
    () => WEEKLY_SALES.reduce((sum, d) => sum + d.amount, 0),
    []
  );

  const maxWeeklyAmount = useMemo(
    () => Math.max(...WEEKLY_SALES.map((d) => d.amount)),
    []
  );

  const topModels = useMemo(() => {
    const counts = new Map();
    orders.forEach((o) => {
      counts.set(o.modelName, (counts.get(o.modelName) || 0) + 1);
    });
    const list = BOUQUET_MODELS.map((m) => ({
      name: m.name,
      count: counts.get(m.name) || 0,
    })).sort((a, b) => b.count - a.count);
    const maxCount = Math.max(1, ...list.map((i) => i.count));
    return list.slice(0, 5).map((item) => ({
      ...item,
      pct: Math.round((item.count / maxCount) * 100),
    }));
  }, [orders]);

  const statusBreakdown = useMemo(() => {
    const total = Math.max(1, orders.length);
    const counts = new Map();
    orders.forEach((o) => {
      counts.set(o.status, (counts.get(o.status) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([status, count]) => ({
      status,
      count,
      pct: Math.round((count / total) * 100),
      color: STATUS_CHART_COLORS[status] || '#86c8b0',
    }));
  }, [orders]);

  const pricingSplit = useMemo(() => {
    const standard = orders.filter((o) => o.pricingMode !== 'budget').length;
    const budget = orders.filter((o) => o.pricingMode === 'budget').length;
    const total = Math.max(1, standard + budget);
    return {
      standard,
      budget,
      standardPct: Math.round((standard / total) * 100),
      budgetPct: Math.round((budget / total) * 100),
    };
  }, [orders]);

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  const donutSegments = useMemo(() => {
    const radius = 44;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return statusBreakdown.map((item) => {
      const length = (item.pct / 100) * circumference;
      const seg = {
        ...item,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    });
  }, [statusBreakdown]);

  return (
    <section className="py-2">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Ringkasan penjualan, grafik performa, dan statistik pesanan
          </p>
        </div>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
        >
          Kelola Pesanan
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* 3 KPI Cards */}
      <div className="admin-cards">
        <div className="admin-card admin-card--mint">
          <span>Pesanan aktif</span>
          <strong>{activeCount}</strong>
        </div>
        <div className="admin-card">
          <span>Total pendapatan</span>
          <strong>{formatRupiah(totalRevenue)}</strong>
        </div>
        <div className="admin-card">
          <span>Rata-rata per pesanan</span>
          <strong>{formatRupiah(averageOrderValue)}</strong>
        </div>
      </div>

      {/* Row 1 Charts: Penjualan Mingguan + Status Pesanan */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
        {/* Bar Chart Penjualan Mingguan */}
        <div className="admin-panel">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--ink)]">
                Grafik Penjualan 7 Hari Terakhir
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                Total minggu ini:{' '}
                <strong className="text-[var(--sb-highlight)]">
                  {formatRupiah(weeklyTotal)}
                </strong>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#86c8b0]/20 px-3 py-1 text-xs font-semibold text-[#86c8b0]">
              <TrendingUp size={13} />
              +18% vs minggu lalu
            </span>
          </div>

          <div className="grid h-48 grid-cols-7 items-end gap-2.5 pt-4">
            {WEEKLY_SALES.map((item) => {
              const heightPct = Math.max(
                14,
                Math.round((item.amount / maxWeeklyAmount) * 100)
              );
              const isPeak = item.amount === maxWeeklyAmount;
              return (
                <div
                  key={item.day}
                  className="group flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="text-[10px] font-semibold text-[var(--ink-muted)] opacity-0 transition group-hover:opacity-100">
                    {Math.round(item.amount / 1000)}rb
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      title={`${item.day}: ${formatRupiah(item.amount)} (${item.orders} pesanan)`}
                      className={`w-full rounded-t-xl transition-all duration-300 ${
                        isPeak
                          ? 'bg-[#f2c230]'
                          : 'bg-[#86c8b0]/85 group-hover:bg-[#86c8b0]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Donut Chart Status Pesanan */}
        <div className="admin-panel flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--ink)]">
              Distribusi Status Pesanan
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              Komposisi dari {orders.length} total pesanan
            </p>
          </div>

          <div className="my-4 flex flex-wrap items-center justify-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="44"
                  fill="none"
                  stroke="var(--line)"
                  strokeWidth="14"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.status}
                    cx="56"
                    cy="56"
                    r="44"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="14"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-[var(--ink)]">
                  {orders.length}
                </span>
                <span className="text-[10px] text-[var(--ink-muted)]">Pesanan</span>
              </div>
            </div>

            <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-0 text-xs">
              {statusBreakdown.map((item) => (
                <li
                  key={item.status}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 text-[var(--ink)]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.status}
                  </span>
                  <span className="font-semibold text-[var(--ink-muted)]">
                    {item.count} ({item.pct}%)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Row 2 Charts: Model Terlaris + Mode Pemesanan */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="admin-panel">
          <h2 className="mb-4 text-base font-bold text-[var(--ink)]">
            Model Buket Terlaris
          </h2>
          <div className="flex flex-col gap-3.5">
            {topModels.map((model, idx) => (
              <div key={model.name}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">
                    {model.name}
                  </span>
                  <span className="text-[var(--ink-muted)]">{model.count} pesanan</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--page)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(8, model.pct)}%`,
                      backgroundColor: idx === 0 ? '#f2c230' : '#86c8b0',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-panel flex flex-col justify-between">
          <div>
            <h2 className="mb-1 text-base font-bold text-[var(--ink)]">
              Preferensi Mode Pemesanan
            </h2>
            <p className="mb-5 text-xs text-[var(--ink-muted)]">
              Perbandingan pesanan Ukuran Standar vs Sesuaikan Budget
            </p>

            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">
                    Ukuran Standar (S / M / L / XL)
                  </span>
                  <span className="font-bold text-[#86c8b0]">
                    {pricingSplit.standard} ({pricingSplit.standardPct}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--page)]">
                  <div
                    className="h-full rounded-full bg-[#86c8b0]"
                    style={{ width: `${pricingSplit.standardPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">
                    Sesuaikan Budget (All-in)
                  </span>
                  <span className="font-bold text-[var(--sb-highlight)]">
                    {pricingSplit.budget} ({pricingSplit.budgetPct}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--page)]">
                  <div
                    className="h-full rounded-full bg-[#f2c230]"
                    style={{ width: `${pricingSplit.budgetPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--page)] px-4 py-3 text-xs">
            <span className="text-[var(--ink-muted)]">Total varian wrap aktif</span>
            <strong className="text-sm text-[var(--ink)]">
              {WRAP_OPTIONS.length} jenis wrap
            </strong>
          </div>
        </div>
      </div>

      {/* Pesanan Terbaru */}
      <div className="admin-panel">
        <h2 className="mb-3 text-base font-bold text-[var(--ink)]">
          Pesanan terbaru
        </h2>
        <ul className="m-0 list-none p-0">
          {recentOrders.map((order) => (
            <li
              key={order.id}
              className="flex items-center justify-between gap-3 border-t border-[var(--line)] py-3 text-sm"
            >
              <div>
                <span className="font-semibold text-[var(--ink)]">
                  {order.modelName} ({order.wrapName})
                </span>
                <span className="ml-2 text-xs text-[var(--ink-muted)]">
                  • {order.customerName}
                </span>
              </div>
              <OrderStatusBadge status={order.status} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AdminProductsPage() {
  const {
    models,
    wraps,
    updateModelImage,
    updateModelPrice,
    toggleModelAvailable,
    updateWrapImage,
    updateWrapPrice,
    toggleWrapAvailable,
  } = useApp();

  const handleFileChange = (callback) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    callback(previewUrl);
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
        <h2 className="mb-4 text-base font-bold text-[var(--ink)]">Model Buket</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">Preview</th>
                <th className="px-4 py-3">Nama Model</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Harga Dasar</th>
                <th className="px-4 py-3">Foto / URL Gambar</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {models.map((model) => (
                <tr key={model.id} className="border-t border-[var(--line)] text-sm">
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
                  <td className="px-4 py-3.5 text-[var(--ink-muted)]">{model.category}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[var(--ink-muted)]">Rp</span>
                      <RupiahInput
                        aria-label={`Harga dasar ${model.name}`}
                        className="w-28 rounded-lg border border-[var(--line)] bg-[var(--page)] px-2.5 py-1 text-sm font-bold text-[var(--sb-highlight)] focus:border-[#f2c230] focus:outline-none"
                        value={model.basePrice}
                        onValueChange={(num) =>
                          updateModelPrice(model.id, num)
                        }
                      />
                    </div>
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
                <div className="font-semibold text-[var(--ink)]">{wrap.name}</div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">{wrap.note}</div>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs text-[var(--ink-muted)]">+ Rp</span>
                  <RupiahInput
                    aria-label={`Tambahan harga ${wrap.name}`}
                    className="w-24 rounded-lg border border-[var(--line)] bg-[var(--card)] px-2 py-1 text-sm font-bold text-[var(--sb-highlight)] focus:border-[#f2c230] focus:outline-none"
                    value={wrap.priceDelta}
                    onValueChange={(num) => updateWrapPrice(wrap.id, num)}
                  />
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
                      onChange={handleFileChange((url) => updateWrapImage(wrap.id, url))}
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

export function AdminCustomersPage() {
  const { users, orders, user: currentUser, updateUser, deleteUser } = useApp();
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [formState, setFormState] = useState({
    username: '',
    phone: '',
    email: '',
    role: 'customer',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const userStats = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const key = o.customerPhone || o.customerName;
      const existing = map.get(key) || { totalOrders: 0, totalSpent: 0 };
      existing.totalOrders += 1;
      existing.totalSpent += Number(o.totalPrice || 0);
      map.set(key, existing);
    });
    return map;
  }, [orders]);

  const openEditModal = (target) => {
    setEditingUser(target);
    setFormState({
      username: target.username || '',
      phone: target.phone || '',
      email: target.email || '',
      role: target.role || 'customer',
      password: '',
    });
    setShowPassword(false);
    setFormError('');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!formState.username.trim() || !formState.phone.trim() || !formState.email.trim()) {
      setFormError('Username, No. WhatsApp, dan Email wajib diisi.');
      return;
    }
    if (formState.password && formState.password.length < 8) {
      setFormError('Password baru minimal 8 karakter.');
      return;
    }

    updateUser(editingUser.id, formState);
    setEditingUser(null);
  };

  const handleDeleteUser = (target) => {
    if (target.id === currentUser?.id) return;
    setDeletingUser(target);
  };

  const confirmDeleteUser = () => {
    if (!deletingUser) return;
    deleteUser(deletingUser.id);
    setDeletingUser(null);
  };

  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Kelola User & Pelanggan
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Edit data lengkap, ubah password, atau hapus akun user terdaftar
        </p>
      </div>

      <div className="admin-panel">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">No. WhatsApp</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Transaksi</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-[var(--ink-muted)]"
                  >
                    Belum ada data user.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const stats = userStats.get(u.phone) ||
                    userStats.get(u.username) || { totalOrders: 0, totalSpent: 0 };
                  const isSelf = u.id === currentUser?.id;

                  return (
                    <tr
                      key={u.id}
                      className="border-t border-[var(--line)] text-sm"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f2c230] text-xs font-bold text-[#1f3d32]">
                            {u.initials}
                          </span>
                          <span className="font-semibold text-[var(--ink)]">
                            {u.username}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--ink-muted)]">
                        {u.phone}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--ink-muted)]">
                        {u.email}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.role === 'admin'
                              ? 'bg-[#f2c230]/20 text-[var(--sb-highlight)]'
                              : 'bg-[#86c8b0]/20 text-[#86c8b0]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-xs text-[var(--ink-muted)]">
                          {stats.totalOrders} pesanan
                        </div>
                        <div className="font-bold text-[var(--sb-highlight)]">
                          {formatRupiah(stats.totalSpent)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--page)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(u)}
                            title={
                              isSelf
                                ? 'Tidak dapat menghapus akun yang sedang aktif'
                                : 'Hapus user'
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={13} />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Edit Data User */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="edit-user-title"
                className="text-lg font-bold text-[var(--ink)]"
              >
                Edit Data User
              </h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label="Tutup modal"
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              {formError && (
                <div className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-300">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Username / Nama Lengkap
                </label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={formState.username}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, username: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  No. WhatsApp / Telepon
                </label>
                <input
                  type="tel"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={formState.phone}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Alamat Email
                </label>
                <input
                  type="email"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Role Akun
                </label>
                <select
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={formState.role}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, role: e.target.value }))
                  }
                >
                  <option value="customer">customer</option>
                  <option value="admin">admin</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Password Baru (kosongkan jika tidak diubah)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimal 8 karakter"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 pr-10 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                    value={formState.password}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, password: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label="Tampilkan password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ink-muted)]"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="cursor-pointer rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-[#f2c230] px-5 py-2 text-xs font-semibold text-[#1f3d32]"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deletingUser)}
        title="Hapus Data User"
        message={
          deletingUser
            ? `Apakah Anda yakin ingin menghapus user "${deletingUser.username}" (${deletingUser.email})? Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, Hapus User"
        onConfirm={confirmDeleteUser}
        onCancel={() => setDeletingUser(null)}
      />
    </section>
  );
}

export function AdminPromoPage() {
  const { promos, addPromo, updatePromo, deletePromo } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [deletingPromo, setDeletingPromo] = useState(null);
  const [promoForm, setPromoForm] = useState({
    code: '',
    title: '',
    description: '',
    discountType: 'nominal',
    discountValue: '10000',
    minOrder: '0',
    isActive: true,
  });

  const openCreate = () => {
    setEditingPromo(null);
    setPromoForm({
      code: '',
      title: '',
      description: '',
      discountType: 'nominal',
      discountValue: '10000',
      minOrder: '0',
      isActive: true,
    });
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
          <div key={promo.id} className="admin-panel flex flex-col justify-between">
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
                    Nilai Potongan {promoForm.discountType === 'nominal' ? '(Rp)' : '(%)'}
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

export function AdminSettingsPage() {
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

      <form onSubmit={handleSubmit} className="admin-panel max-w-2xl space-y-4 text-sm">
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
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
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
            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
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
