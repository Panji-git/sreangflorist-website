import { Link } from 'react-router-dom';
import { MessageCircle, ShoppingBag, Calendar, Clock } from 'lucide-react';
import { useApp } from '../context/useApp';
import {
  ADMIN_WHATSAPP,
  BOUQUET_MODELS,
  WRAP_OPTIONS,
  formatRupiah,
  formatDateIndo,
} from '../data/mockData';
import BouquetIllustration from '../components/BouquetIllustration';
import OrderStatusBadge from '../components/OrderStatusBadge';

export default function CartPage() {
  const { customerOrders, user } = useApp();

  const buildAdminWaUrl = () => {
    const summary = customerOrders
      .slice(0, 5)
      .map(
        (o) =>
          `- ${o.id}: ${o.modelName} (${o.wrapName}, ${o.sizeLabel}) - ${formatRupiah(o.totalPrice)} [${o.status}]`
      )
      .join('\n');

    const text = `Halo Admin Sreang Florist, saya ${
      user?.username || 'Pelanggan'
    } ingin menanyakan pesanan saya:\n\n${summary}`;
    return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section style={{ padding: '48px 0 80px', minHeight: 'calc(100vh - 72px)' }}>
      <div className="container" style={{ maxWidth: '920px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '28px',
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(1.6rem, 3vw, 2rem)',
                fontWeight: 700,
                color: 'var(--green-primary)',
                margin: 0,
              }}
            >
              Pesanan Anda
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              Pantau detail kustomisasi, waktu pengambilan, dan status pesanan Anda.
            </p>
          </div>
          <Link to="/#katalog" className="btn btn-outline" style={{ padding: '9px 18px', fontSize: '0.84rem' }}>
            + Tambah Pesanan
          </Link>
        </div>

        {customerOrders.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--white)',
              border: '1.5px solid var(--border-soft)',
              borderRadius: '20px',
              padding: '56px 24px',
              textAlign: 'center',
            }}
          >
            <ShoppingBag size={42} color="#155F49" style={{ margin: '0 auto 12px' }} />
            <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>Keranjang Masih Kosong</h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', margin: '0 0 20px' }}>
              Yuk pilih model buket favoritmu dan sesuaikan dengan keinginanmu!
            </p>
            <Link to="/#katalog" className="btn btn-primary">
              Jelajahi Katalog
            </Link>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {customerOrders.map((order) => {
                const model =
                  BOUQUET_MODELS.find((m) => m.id === order.modelId) || BOUQUET_MODELS[0];
                const wrap =
                  WRAP_OPTIONS.find((w) => w.id === order.wrapId) || WRAP_OPTIONS[0];

                return (
                  <article
                    key={order.id}
                    style={{
                      backgroundColor: 'var(--white)',
                      border: '1.5px solid var(--green-primary)',
                      borderRadius: '20px',
                      padding: '18px 22px',
                      display: 'grid',
                      gridTemplateColumns: '1fr auto',
                      gap: '18px',
                      alignItems: 'center',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                    className="cart-item-card"
                  >
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center', minWidth: 0 }}>
                      <div
                        style={{
                          width: '82px',
                          height: '82px',
                          borderRadius: '14px',
                          border: '1.5px solid var(--yellow-accent)',
                          backgroundColor: 'var(--cream-bg)',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <BouquetIllustration
                          petalColor={model.petalColor}
                          accentColor={model.accentColor}
                          wrapColor={wrap.swatch}
                          size={70}
                        />
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            flexWrap: 'wrap',
                            marginBottom: '8px',
                          }}
                        >
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                            {order.id}
                          </span>
                          <OrderStatusBadge status={order.status} />
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                          <span className="detail-pill">{order.modelName}</span>
                          <span className="detail-pill">{order.wrapName}</span>
                          <span className="detail-pill">
                            {order.pricingMode === 'budget'
                              ? `Budget ${formatRupiah(order.customBudget)}`
                              : order.sizeLabel}
                          </span>
                        </div>

                        <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--green-primary)' }}>
                          {formatRupiah(order.totalPrice)}
                        </div>

                        {order.notes && (
                          <p
                            style={{
                              margin: '4px 0 0',
                              fontSize: '0.8rem',
                              color: 'var(--ink-muted)',
                            }}
                          >
                            Catatan: {order.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className="cart-item-schedule"
                      style={{
                        borderLeft: '1.5px solid #D3E0DA',
                        paddingLeft: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        minWidth: '185px',
                      }}
                    >
                      <span className="detail-pill">
                        <Calendar size={13} />
                        {formatDateIndo(order.pickupDate)}
                      </span>
                      <span className="detail-pill" style={{ width: 'fit-content' }}>
                        <Clock size={13} />
                        {order.pickupTime} WIB
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            <div style={{ textAlign: 'center', marginTop: '36px' }}>
              <a
                href={buildAdminWaUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
                style={{ minWidth: '280px', padding: '14px 32px', fontSize: '1rem' }}
              >
                <MessageCircle size={18} />
                Hubungi Admin
              </a>
            </div>
          </>
        )}
      </div>

      <style>{`
        .detail-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: var(--green-primary);
          color: var(--white);
          font-size: 0.78rem;
          font-weight: 500;
          padding: 5px 14px;
          border-radius: 9999px;
        }
        @media (max-width: 700px) {
          .cart-item-card {
            grid-template-columns: 1fr !important;
          }
          .cart-item-schedule {
            border-left: none !important;
            border-top: 1px dashed #D3E0DA;
            padding-left: 0 !important;
            padding-top: 12px;
            flex-direction: row !important;
            flex-wrap: wrap;
          }
        }
      `}</style>
    </section>
  );
}
