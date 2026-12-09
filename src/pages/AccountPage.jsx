import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, ShieldCheck, User, Lock } from 'lucide-react';
import { api } from '../services/api.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatDzd, pickLoc } from '../i18n/translations.js';
import AccountSkeleton, { AccountOrdersTableSkeleton } from '../components/AccountSkeleton.jsx';
import SuperAdminForgotPasswordModal from '../components/SuperAdminForgotPasswordModal.jsx';

export default function AccountPage() {
  const { user, authReady, login, register, loginWithGoogle, loginWithFacebook, setAuthSession, logout, lang, notify, t } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '';
  const redirectTo = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '';
  const [mode, setMode] = useState('login');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [wilayas, setWilayas] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    wilayaCode: '16',
    commune: '',
    address: '',
  });

  useEffect(() => {
    api.getWilayas().then((res) => setWilayas(res.wilayas || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setOrdersLoading(true);
      api
        .getMyOrders()
        .then((res) => setOrders(res.orders || []))
        .catch(() => {})
        .finally(() => setOrdersLoading(false));
    } else {
      setOrders([]);
      setOrdersLoading(false);
    }
  }, [user]);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const logged = await login(loginForm.email, loginForm.password);
      notify(`Bienvenue, ${logged.full_name} !`);
      if (redirectTo) {
        navigate(redirectTo);
      } else if (logged.role === 'admin') {
        navigate('/admin');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await register(regForm);
      notify(`Compte créé pour ${created.full_name} !`);
      if (redirectTo) {
        navigate(redirectTo);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleAuth() {
    setError('');
    setSubmitting(true);
    try {
      const { user: logged, isNew } = await loginWithGoogle();
      notify(isNew ? `Compte créé pour ${logged.full_name} !` : `Bienvenue, ${logged.full_name} !`);
      if (redirectTo) {
        navigate(redirectTo);
      } else if (logged.role === 'admin') {
        navigate('/admin');
      }
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
        return;
      }
      setError(err.message || 'Impossible de continuer avec Google');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFacebookAuth() {
    setError('');
    setSubmitting(true);
    try {
      const { user: logged, isNew } = await loginWithFacebook();
      notify(isNew ? `Compte créé pour ${logged.full_name} !` : `Bienvenue, ${logged.full_name} !`);
      if (redirectTo) {
        navigate(redirectTo);
      } else if (logged.role === 'admin') {
        navigate('/admin');
      }
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user') {
        return;
      }
      setError(err.message || 'Impossible de continuer avec Facebook');
    } finally {
      setSubmitting(false);
    }
  }

  if (!authReady) {
    return <AccountSkeleton />;
  }

  if (user) {
    return (
      <main className="container section" style={{ maxWidth: 880 }}>
        <div
          className="panel"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <User size={28} color="var(--cedar)" />
            <div>
              <h1 className="serif" style={{ fontSize: '1.8rem' }}>{user.full_name}</h1>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                {user.email}
                {user.phone ? ` • ${user.phone}` : ''}
                {user.role === 'admin'
                  ? user.is_primary_admin
                    ? ` • ${t.primaryAdminLabel}`
                    : ` • ${t.adminLabel}`
                  : ''}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {user.role === 'admin' && (
              <Link to="/admin" className="btn btn-primary btn-sm">
                <ShieldCheck size={15} /> {t.adminSpaceBtn}
              </Link>
            )}
            <button type="button" className="btn btn-outline btn-sm" onClick={logout}>
              <LogOut size={15} /> {t.logoutBtn}
            </button>
          </div>
        </div>

        <div className="panel">
          <h2 className="serif" style={{ fontSize: '1.6rem', marginBottom: 14 }}>{t.myOrdersTitle}</h2>
          {ordersLoading ? (
            <AccountOrdersTableSkeleton />
          ) : orders.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>{t.noAccountOrders}</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t.orderNoCol}</th>
                    <th>{t.wilaya}</th>
                    <th>{t.totalCol}</th>
                    <th>{t.statusCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link to={`/track?order=${o.order_number}`} style={{ color: 'var(--cedar)', fontWeight: 700 }}>
                          {o.order_number}
                        </Link>
                      </td>
                      <td>{o.wilaya_name_fr} ({o.commune})</td>
                      <td className="tabular-nums">{formatDzd(o.total_dzd, lang)}</td>
                      <td>
                        <span className={`status-badge status-${o.status}`}>
                          {t.statusLabels?.[o.status] || o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="container section" style={{ maxWidth: 560 }}>
      <div className="panel" style={{ padding: 32 }}>
        {redirectTo === '/checkout' && (
          <div className="auth-order-notice" style={{ marginBottom: 18 }}>
            <Lock size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{t.signInRequiredTitle}</strong>
              <p>{t.signInRequiredDesc}</p>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
            style={{ flex: 1 }}
          >
            {t.loginTab}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
            style={{ flex: 1 }}
          >
            {t.registerTab}
          </button>
        </div>

        {error && (
          <div style={{ padding: 10, borderRadius: 8, background: '#fee2e2', color: '#991b1b', marginBottom: 14 }}>
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 14 }}>
            <h1 className="serif" style={{ fontSize: '1.9rem', color: 'var(--cedar)' }}>
              {t.accountLoginTitle}
            </h1>
            <div className="social-auth-stack">
              <button
                type="button"
                className="gsi-material-button"
                onClick={handleGoogleAuth}
                disabled={submitting}
              >
                <span className="gsi-material-button-icon" aria-hidden="true">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block', width: 20, height: 20 }}>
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
                onClick={handleFacebookAuth}
                disabled={submitting}
              >
                <span className="gsi-material-button-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" style={{ display: 'block', width: 20, height: 20 }} fill="#ffffff">
                    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.026 4.388 11.022 10.125 11.927v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.095 24 18.099 24 12.073z" />
                  </svg>
                </span>
                <span>{t.facebookContinue}</span>
              </button>
            </div>
            <div className="auth-divider"><span>{t.orDivider}</span></div>
            <div className="field">
              <label>{t.emailLabel}</label>
              <input
                type="email"
                className="text-input"
                required
                placeholder="amina@example.dz"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              />
            </div>
            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <label style={{ marginBottom: 0 }}>{t.passwordLabel}</label>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    color: 'var(--cedar)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  {t.forgotAdminLink}
                </button>
              </div>
              <input
                type="password"
                className="text-input"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? t.signingInBtn : t.signInBtn}
            </button>

            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--bg-soft)',
                fontSize: '0.82rem',
                color: 'var(--muted)',
              }}
            >
              <strong>{t.demoClientLabel}</strong>
              <div>amina@example.dz / Client123!</div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="form-grid">
            <div className="field full">
              <h1 className="serif" style={{ fontSize: '1.9rem', color: 'var(--cedar)' }}>
                {t.accountRegisterTitle}
              </h1>
            </div>
            <div className="field full">
              <div className="social-auth-stack">
                <button
                  type="button"
                  className="gsi-material-button"
                  onClick={handleGoogleAuth}
                  disabled={submitting}
                >
                  <span className="gsi-material-button-icon" aria-hidden="true">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block', width: 20, height: 20 }}>
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </span>
                  <span className="gsi-material-button-contents">{t.googleRegister}</span>
                </button>
                <button
                  type="button"
                  className="fb-auth-button"
                  onClick={handleFacebookAuth}
                  disabled={submitting}
                >
                  <span className="gsi-material-button-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" style={{ display: 'block', width: 20, height: 20 }} fill="#ffffff">
                      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.026 4.388 11.022 10.125 11.927v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.095 24 18.099 24 12.073z" />
                    </svg>
                  </span>
                  <span>{t.facebookRegister}</span>
                </button>
              </div>
              <div className="auth-divider" style={{ marginTop: 14 }}><span>{t.orDivider}</span></div>
            </div>
            <div className="field">
              <label>{t.fullName} *</label>
              <input
                className="text-input"
                required
                value={regForm.fullName}
                onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>{t.phone} *</label>
              <input
                className="text-input"
                required
                placeholder="0550123456"
                value={regForm.phone}
                onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
              />
            </div>
            <div className="field">
              <label>{t.emailLabel} *</label>
              <input
                type="email"
                className="text-input"
                required
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label>{t.passwordLabel} (min 6) *</label>
              <input
                type="password"
                className="text-input"
                required
                minLength={6}
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
              />
            </div>
            <div className="field">
              <label>{t.wilaya}</label>
              <select
                className="select-input"
                value={regForm.wilayaCode}
                onChange={(e) => setRegForm({ ...regForm, wilayaCode: e.target.value })}
              >
                {wilayas.map((w) => (
                  <option key={w.code} value={w.code}>
                    {w.code} - {pickLoc(w, 'name', lang)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{t.commune}</label>
              <input
                className="text-input"
                value={regForm.commune}
                onChange={(e) => setRegForm({ ...regForm, commune: e.target.value })}
              />
            </div>
            <div className="field full">
              <label>{t.address}</label>
              <input
                className="text-input"
                value={regForm.address}
                onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
              />
            </div>
            <div className="field full">
              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                {submitting ? t.creatingAccountBtn : t.createAccountBtn}
              </button>
            </div>
          </form>
        )}
      </div>
      <SuperAdminForgotPasswordModal
        open={forgotModalOpen}
        defaultEmail={loginForm.email}
        onClose={() => setForgotModalOpen(false)}
        onSuccess={(res) => {
          if (res?.token && res?.user) {
            setAuthSession(res.token, res.user);
            notify(res.message || 'Mot de passe réinitialisé avec succès !');
            navigate(redirectTo || '/admin');
          }
        }}
      />
    </main>
  );
}
