import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Truck } from 'lucide-react';
import { api } from '../services/api.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatDzd } from '../i18n/translations.js';
import TrackOrderSkeleton from '../components/TrackOrderSkeleton.jsx';

const STEPS = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered'];

export default function TrackOrderPage() {
  const { lang, t, user } = useStore();
  const [params] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      api.getMyOrders().then((res) => setMyOrders(res.orders || [])).catch(() => {});
    }
  }, [user]);

  async function handleTrack(e) {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    try {
      const res = await api.trackOrder(orderNumber, phone);
      setOrder(res.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickSelect(o) {
    setOrderNumber(o.order_number);
    setPhone(o.customer_phone);
    setError('');
    setLoading(true);
    try {
      const res = await api.trackOrder(o.order_number, o.customer_phone);
      setOrder(res.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const currentStepIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <main className="container section" style={{ maxWidth: 780 }}>
      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <PackageSearch size={24} color="var(--cedar)" />
          <h1 className="serif" style={{ fontSize: '2rem', color: 'var(--cedar)' }}>
            {t.trackTitle}
          </h1>
        </div>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>{t.trackDesc}</p>

        {user && myOrders.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--muted)', display: 'block', marginBottom: 8 }}>
              {t.recentOrdersLabel} :
            </span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {myOrders.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleQuickSelect(o)}
                >
                  {o.order_number} ({t.statusLabels?.[o.status] || o.status})
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleTrack} className="form-grid">
          <div className="field">
            <label>{t.orderNumber}</label>
            <input
              className="text-input"
              required
              placeholder="YB-2026-123456"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
            />
          </div>
          <div className="field">
            <label>{t.phone}</label>
            <input
              className="text-input"
              required
              placeholder="0550123456"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="field full">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t.searchingLabel : t.trackBtn}
            </button>
          </div>
        </form>

        {error && (
          <div style={{ marginTop: 16, padding: 12, borderRadius: 8, background: '#fee2e2', color: '#991b1b' }}>
            {error}
          </div>
        )}

        {loading && <TrackOrderSkeleton />}

        {order && !loading && (
          <div style={{ marginTop: 26, borderTop: '1px solid var(--border)', paddingTop: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 className="serif" style={{ fontSize: '1.6rem' }}>
                  {order.order_number}
                </h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                  <Truck size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {order.wilaya_name_fr} (
                  {order.commune}) • {order.estimated_days}
                </p>
              </div>
              <span className={`status-badge status-${order.status}`}>
                {t.statusLabels?.[order.status] || order.status}
              </span>
            </div>

            {order.status !== 'cancelled' && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: 8,
                  margin: '20px 0',
                }}
              >
                {STEPS.map((st, idx) => (
                  <div
                    key={st}
                    style={{
                      padding: '8px 6px',
                      borderRadius: 8,
                      textAlign: 'center',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      background: idx <= currentStepIdx ? 'var(--cedar)' : 'var(--bg-soft)',
                      color: idx <= currentStepIdx ? '#fff' : 'var(--muted)',
                    }}
                  >
                    {t.statusLabels?.[st] || st}
                  </div>
                ))}
              </div>
            )}

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t.productCol}</th>
                    <th>{t.qtyShort}</th>
                    <th>{t.totalCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((it) => (
                    <tr key={it.id}>
                      <td>
                        {it.product_name} {it.shade ? `(${it.shade})` : ''}
                      </td>
                      <td className="tabular-nums">{it.quantity}</td>
                      <td className="tabular-nums">{formatDzd(it.line_total_dzd, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14, fontSize: '1.15rem' }}>
              <strong className="tabular-nums">
                {t.total} : {formatDzd(order.total_dzd, lang)}
              </strong>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
