import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Truck, Wallet, Tag, Lock } from 'lucide-react';
import { api } from '../services/api.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatDzd, pickLoc } from '../i18n/translations.js';

export default function CheckoutPage() {
  const { lang, t, cart, cartSubtotal, clearCart, user, authReady, loginWithGoogle, loginWithFacebook, notify } = useStore();
  const [wilayas, setWilayas] = useState([]);
  const [form, setForm] = useState({
    customerName: user?.full_name || '',
    customerPhone: user?.phone || '',
    customerEmail: user?.email || '',
    wilayaCode: user?.wilaya_code || '16',
    commune: user?.commune || '',
    address: user?.address || '',
    deliveryType: 'home',
    paymentMethod: 'cod',
    paymentReference: '',
    notes: '',
  });

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    api
      .getWilayas()
      .then((res) => setWilayas(res.wilayas || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.full_name || '',
        customerPhone: prev.customerPhone || user.phone || '',
        customerEmail: prev.customerEmail || user.email || '',
        wilayaCode: prev.wilayaCode || user.wilaya_code || '16',
        commune: prev.commune || user.commune || '',
        address: prev.address || user.address || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (confirmedOrder) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [confirmedOrder]);

  const selectedWilaya = wilayas.find((w) => w.code === form.wilayaCode) || {
    code: form.wilayaCode,
    name_fr: 'Alger',
    home_fee_dzd: 400,
    stopdesk_fee_dzd: 250,
    estimated_days: '24h-48h',
  };

  let shippingFee =
    form.deliveryType === 'stopdesk'
      ? Number(selectedWilaya.stopdesk_fee_dzd || 0)
      : Number(selectedWilaya.home_fee_dzd || 0);

  let discountDzd = 0;
  if (appliedPromo) {
    if (appliedPromo.discount_type === 'percent') {
      discountDzd = Math.round((cartSubtotal * appliedPromo.discount_value) / 100);
    } else if (appliedPromo.discount_type === 'fixed') {
      discountDzd = Math.min(cartSubtotal, appliedPromo.discount_value);
    } else if (appliedPromo.discount_type === 'free_shipping') {
      shippingFee = 0;
    }
  }

  const grandTotal = Math.max(0, cartSubtotal - discountDzd + shippingFee);

  async function handleApplyPromo() {
    if (!promoInput.trim()) return;
    try {
      const res = await api.validatePromo(promoInput.trim(), cartSubtotal);
      setAppliedPromo(res.promo);
      notify(`${t.promoAppliedToast} (${res.promo.code})`);
    } catch (err) {
      setAppliedPromo(null);
      notify(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!user) {
      setError(t.signInRequiredDesc);
      notify(t.signInRequiredTitle);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        promoCode: appliedPromo?.code || undefined,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          shade: item.shade || null,
        })),
      };
      const res = await api.createOrder(payload);
      setConfirmedOrder(res.order);
      clearCart();
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCheckoutGoogleSignIn() {
    setError('');
    setSubmitting(true);
    try {
      const { user: logged, isNew } = await loginWithGoogle();
      notify(isNew ? `Compte créé pour ${logged.full_name} !` : `Bienvenue, ${logged.full_name} !`);
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
        return;
      }
      setError(err.message || 'Impossible de continuer avec Google');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCheckoutFacebookSignIn() {
    setError('');
    setSubmitting(true);
    try {
      const { user: logged, isNew } = await loginWithFacebook();
      notify(isNew ? `Compte créé pour ${logged.full_name} !` : `Bienvenue, ${logged.full_name} !`);
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user') {
        return;
      }
      setError(err.message || 'Impossible de continuer avec Facebook');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <main className="container section">
        <div className="panel" style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center', padding: 36 }}>
          <CheckCircle2 size={54} color="var(--success)" style={{ margin: '0 auto 14px' }} />
          <h1 className="serif" style={{ fontSize: '2.2rem', color: 'var(--cedar)' }}>
            {t.orderConfirmed}
          </h1>
          <p style={{ color: 'var(--muted)', marginTop: 8 }}>
            {t.orderConfirmedNote}
          </p>

          <div
            className="panel"
            style={{ background: 'var(--bg)', marginTop: 22, textAlign: 'start', display: 'grid', gap: 10 }}
          >
            <div>
              <strong>{t.orderNumber} :</strong>{' '}
              <span style={{ color: 'var(--terracotta)', fontWeight: 700, fontSize: '1.1rem' }}>
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div>
              <strong>{t.wilaya} :</strong> {confirmedOrder.wilayaName} ({confirmedOrder.estimatedDays})
            </div>
            <div>
              <strong>{t.total} :</strong>{' '}
              <span className="tabular-nums">{formatDzd(confirmedOrder.totalDzd, lang)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
            <Link to={`/track?order=${confirmedOrder.orderNumber}`} className="btn btn-primary">
              {t.navTrack}
            </Link>
            <Link to="/" className="btn btn-outline">
              {t.navShop}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="container section">
        <div className="panel" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--muted)', marginBottom: 16 }}>{t.emptyCart}</p>
          <Link to="/" className="btn btn-primary">
            {t.heroCta}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container section">
      <h1 className="serif" style={{ fontSize: '2.2rem', color: 'var(--cedar)', marginBottom: 20 }}>
        {t.checkoutTitle}
      </h1>

      {authReady && !user && (
        <div className="auth-order-notice auth-order-banner" style={{ marginBottom: 20 }}>
          <Lock size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <strong>{t.signInRequiredTitle}</strong>
            <p>{t.signInRequiredDesc}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
              <Link to="/account?redirect=/checkout" className="btn btn-primary btn-sm">
                {t.signInToOrderBtn}
              </Link>
              <button
                type="button"
                className="gsi-material-button"
                style={{ width: 'auto', padding: '8px 16px', fontSize: '0.84rem' }}
                onClick={handleCheckoutGoogleSignIn}
                disabled={submitting}
              >
                <span className="gsi-material-button-icon" aria-hidden="true">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block', width: 17, height: 17 }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </span>
                <span className="gsi-material-button-contents">{t.googleContinue}</span>
              </button>
              <button
                type="button"
                className="fb-auth-button"
                style={{ width: 'auto', padding: '8px 16px', fontSize: '0.84rem' }}
                onClick={handleCheckoutFacebookSignIn}
                disabled={submitting}
              >
                <span className="gsi-material-button-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" style={{ display: 'block', width: 17, height: 17 }} fill="#ffffff">
                    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.026 4.388 11.022 10.125 11.927v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.095 24 18.099 24 12.073z" />
                  </svg>
                </span>
                <span>{t.facebookContinue}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <form className="checkout-layout" onSubmit={handleSubmit}>
        <div className="panel" style={{ display: 'grid', gap: 20 }}>
          <h2 className="serif" style={{ fontSize: '1.5rem' }}>
            {t.shippingDetails}
          </h2>

          {error && (
            <div
              style={{
                padding: 12,
                borderRadius: 8,
                background: '#fee2e2',
                color: '#991b1b',
                fontSize: '0.9rem',
              }}
            >
              {error}
            </div>
          )}

          <div className="form-grid">
            <div className="field">
              <label>{t.fullName} *</label>
              <input
                className="text-input"
                required
                placeholder="Ex: Amina Benali"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
            </div>

            <div className="field">
              <label>{t.phone} *</label>
              <input
                className="text-input"
                required
                placeholder="0550 12 34 56"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              />
            </div>

            <div className="field">
              <label>{t.wilaya} *</label>
              <select
                className="select-input"
                value={form.wilayaCode}
                onChange={(e) => setForm({ ...form, wilayaCode: e.target.value })}
              >
                {wilayas.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.code} - {pickLoc(w, 'name', lang)} ({formatDzd(w.home_fee_dzd, lang)})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>{t.commune} *</label>
              <input
                className="text-input"
                required
                placeholder="Ex: Hydra, Bir El Djir..."
                value={form.commune}
                onChange={(e) => setForm({ ...form, commune: e.target.value })}
              />
            </div>

            <div className="field full">
              <label>{t.address} *</label>
              <input
                className="text-input"
                required
                placeholder="Cité, Rue, N° bâtiment ou agence Stop-Desk"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <div className="field full">
              <label>{t.emailOptional}</label>
              <input
                type="email"
                className="text-input"
                placeholder="exemple@email.dz"
                value={form.customerEmail}
                onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 10 }}>
              <Truck size={15} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t.deliveryMode} (
              {selectedWilaya.estimated_days})
            </label>
            <div className="radio-cards" style={{ gridTemplateColumns: '1fr' }}>
              <div
                className={`radio-card ${form.deliveryType === 'home' ? 'selected' : ''}`}
                onClick={() => setForm({ ...form, deliveryType: 'home' })}
              >
                <strong>{t.homeDelivery}</strong>
                <span style={{ color: 'var(--cedar)', fontWeight: 700 }}>
                  {formatDzd(selectedWilaya.home_fee_dzd, lang)}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 10 }}>
              <Wallet size={15} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t.paymentMethod}
            </label>
            <div className="radio-cards" style={{ gridTemplateColumns: '1fr' }}>
              <div className="radio-card selected">
                <strong>{t.codLabel}</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{t.codDesc}</span>
              </div>
            </div>
          </div>
        </div>

        <aside className="panel" style={{ display: 'grid', gap: 16 }}>
          <h2 className="serif" style={{ fontSize: '1.5rem' }}>
            {t.summaryTitle}
          </h2>

          <div style={{ display: 'grid', gap: 10 }}>
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.shade || 'std'}`}
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', gap: 10 }}
              >
                <span>
                  {pickLoc(item, 'name', lang)} × {item.quantity}
                  {item.shade ? ` (${item.shade})` : ''}
                </span>
                <strong className="tabular-nums">{formatDzd(item.price_dzd * item.quantity, lang)}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                className="text-input"
                placeholder={`${t.promoCode} (BIENVENUE10)`}
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleApplyPromo}>
              <Tag size={14} /> {t.applyPromo}
            </button>
          </div>

          <div className="tabular-nums" style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{t.subtotal}</span>
              <span>{formatDzd(cartSubtotal, lang)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{t.shippingFee}</span>
              <span>{shippingFee === 0 ? t.freeLabel : formatDzd(shippingFee, lang)}</span>
            </div>
            {discountDzd > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                <span>{t.discount}</span>
                <span>-{formatDzd(discountDzd, lang)}</span>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.2rem',
                fontWeight: 700,
                color: 'var(--cedar)',
                borderTop: '1px solid var(--border)',
                paddingTop: 10,
              }}
            >
              <span>{t.total}</span>
              <span>{formatDzd(grandTotal, lang)}</span>
            </div>
          </div>

          {user ? (
            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
              {submitting ? t.savingOrder : t.placeOrder}
            </button>
          ) : (
            <Link to="/account?redirect=/checkout" className="btn btn-primary" style={{ width: '100%' }}>
              {t.signInToOrderBtn}
            </Link>
          )}
        </aside>
      </form>
    </main>
  );
}
