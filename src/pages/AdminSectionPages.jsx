import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  ACTIVE_ORDER_STATUSES,
  ADMIN_WHATSAPP,
  BOUQUET_MODELS,
  STORE_INFO,
  WRAP_OPTIONS,
  formatRupiah,
} from '../data/mockData';
import OrderStatusBadge from '../components/OrderStatusBadge';

export function AdminDashboardPage() {
  const { orders } = useApp();

  const activeCount = useMemo(
    () => orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
    [orders]
  );

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'Selesai')
        .reduce((acc, item) => acc + Number(item.totalPrice || 0), 0),
    [orders]
  );

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  return (
    <section className="py-2">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#eef5f1] sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#a9b8b1]">Ringkasan toko hari ini</p>
        </div>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 rounded-full border border-[#2a4339] bg-[#1a2e26] px-5 py-2.5 text-sm font-semibold text-[#eef5f1] transition hover:border-[#f2c230] hover:text-[#f2c230]"
        >
          Kelola Pesanan
          <ArrowRight size={16} />
        </Link>
      </div>

      <div className="admin-cards">
        <div className="admin-card admin-card--mint">
          <span>Pesanan aktif</span>
          <strong>{activeCount}</strong>
        </div>
        <div className="admin-card">
          <span>Pendapatan</span>
          <strong>{formatRupiah(totalRevenue)}</strong>
        </div>
        <div className="admin-card">
          <span>Produk aktif</span>
          <strong>{BOUQUET_MODELS.length}</strong>
        </div>
      </div>

      <div className="admin-panel">
        <h2 className="mb-3 text-base font-bold text-[#eef5f1]">
          Pesanan terbaru
        </h2>
        <ul className="m-0 list-none p-0">
          {recentOrders.map((order) => (
            <li
              key={order.id}
              className="flex items-center justify-between gap-3 border-t border-[#2a4339] py-3 text-sm"
            >
              <div>
                <span className="font-semibold text-[#eef5f1]">
                  {order.modelName} ({order.wrapName})
                </span>
                <span className="ml-2 text-xs text-[#a9b8b1]">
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
  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#eef5f1] sm:text-3xl">
          Produk
        </h1>
        <p className="mt-1 text-sm text-[#a9b8b1]">
          Daftar model buket dan pilihan wrap yang tersedia di katalog
        </p>
      </div>

      <div className="admin-panel mb-6">
        <h2 className="mb-4 text-base font-bold text-[#eef5f1]">Model Buket</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#2a4339] text-xs font-semibold uppercase tracking-wider text-[#a9b8b1]">
                <th className="px-4 py-3">Nama Model</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Harga Dasar</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {BOUQUET_MODELS.map((model) => (
                <tr key={model.id} className="border-t border-[#2a4339] text-sm">
                  <td className="px-4 py-3.5 font-semibold text-[#eef5f1]">
                    {model.name}
                  </td>
                  <td className="px-4 py-3.5 text-[#a9b8b1]">{model.category}</td>
                  <td className="px-4 py-3.5 font-bold text-[#f2c230]">
                    {formatRupiah(model.basePrice)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                      Tersedia
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel">
        <h2 className="mb-4 text-base font-bold text-[#eef5f1]">
          Pilihan Wrap
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WRAP_OPTIONS.map((wrap) => (
            <div
              key={wrap.id}
              className="rounded-2xl border border-[#2a4339] bg-[#12201a] p-4"
            >
              <div className="font-semibold text-[#eef5f1]">{wrap.name}</div>
              <div className="mt-1 text-xs text-[#a9b8b1]">{wrap.note}</div>
              <div className="mt-2 text-sm font-bold text-[#f2c230]">
                + {formatRupiah(wrap.priceDelta)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AdminCustomersPage() {
  const { orders } = useApp();

  const customers = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const key = o.customerPhone || o.customerName;
      const existing = map.get(key);
      if (existing) {
        existing.totalOrders += 1;
        existing.totalSpent += Number(o.totalPrice || 0);
      } else {
        map.set(key, {
          name: o.customerName,
          phone: o.customerPhone,
          totalOrders: 1,
          totalSpent: Number(o.totalPrice || 0),
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#eef5f1] sm:text-3xl">
          Pelanggan
        </h1>
        <p className="mt-1 text-sm text-[#a9b8b1]">
          Daftar pelanggan yang pernah melakukan pemesanan
        </p>
      </div>

      <div className="admin-panel">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#2a4339] text-xs font-semibold uppercase tracking-wider text-[#a9b8b1]">
                <th className="px-4 py-3">Nama Pelanggan</th>
                <th className="px-4 py-3">No. WhatsApp</th>
                <th className="px-4 py-3">Jumlah Pesanan</th>
                <th className="px-4 py-3">Total Transaksi</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((cust) => (
                <tr key={cust.phone + cust.name} className="border-t border-[#2a4339] text-sm">
                  <td className="px-4 py-3.5 font-semibold text-[#eef5f1]">
                    {cust.name}
                  </td>
                  <td className="px-4 py-3.5 text-[#a9b8b1]">{cust.phone}</td>
                  <td className="px-4 py-3.5">{cust.totalOrders} pesanan</td>
                  <td className="px-4 py-3.5 font-bold text-[#f2c230]">
                    {formatRupiah(cust.totalSpent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function AdminPromoPage() {
  const promos = [
    {
      code: 'WISUDA2026',
      title: 'Gratis Kartu Ucapan & Pita Satin',
      desc: 'Berlaku untuk seluruh pemesanan buket ukuran M, L, dan XL.',
      status: 'Aktif',
    },
    {
      code: 'HEMAT30K',
      title: 'Paket Custom Budget Mulai Rp 30.000',
      desc: 'Bebas sesuaikan budget all-in untuk kebutuhan hadiah mendadak.',
      status: 'Aktif',
    },
  ];

  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#eef5f1] sm:text-3xl">Promo</h1>
        <p className="mt-1 text-sm text-[#a9b8b1]">
          Program promo dan penawaran spesial Sreang Florist
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {promos.map((promo) => (
          <div key={promo.code} className="admin-panel">
            <div className="mb-2 flex items-center justify-between">
              <span className="rounded-full bg-[#f2c230] px-3 py-1 text-xs font-bold text-[#1f3d32]">
                {promo.code}
              </span>
              <span className="text-xs font-semibold text-[#86c8b0]">
                {promo.status}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#eef5f1]">{promo.title}</h2>
            <p className="mt-1 text-sm text-[#a9b8b1]">{promo.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AdminSettingsPage() {
  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#eef5f1] sm:text-3xl">
          Pengaturan
        </h1>
        <p className="mt-1 text-sm text-[#a9b8b1]">
          Informasi toko dan kontak WhatsApp admin
        </p>
      </div>

      <div className="admin-panel max-w-2xl space-y-4 text-sm">
        <div className="border-b border-[#2a4339] pb-3">
          <div className="text-xs text-[#a9b8b1]">Nama Toko</div>
          <div className="mt-0.5 font-semibold text-[#eef5f1]">
            {STORE_INFO.name}
          </div>
        </div>
        <div className="border-b border-[#2a4339] pb-3">
          <div className="text-xs text-[#a9b8b1]">Alamat Toko</div>
          <div className="mt-0.5 font-semibold text-[#eef5f1]">
            {STORE_INFO.address}
          </div>
        </div>
        <div className="border-b border-[#2a4339] pb-3">
          <div className="text-xs text-[#a9b8b1]">Jam Operasional</div>
          <div className="mt-0.5 font-semibold text-[#eef5f1]">
            {STORE_INFO.hours}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            <div className="text-xs text-[#a9b8b1]">WhatsApp Admin</div>
            <div className="mt-0.5 font-semibold text-[#f2c230]">
              {STORE_INFO.whatsappDisplay}
            </div>
          </div>
          <a
            href={`https://wa.me/${ADMIN_WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#f2c230] px-4 py-2 text-xs font-semibold text-[#1f3d32]"
          >
            <MessageCircle size={15} />
            Uji Link WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
