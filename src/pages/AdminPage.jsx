import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { api } from '../services/api.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatDzd } from '../i18n/translations.js';
import AdminSkeleton, { AdminTableSkeleton } from '../components/AdminSkeleton.jsx';
import SuperAdminForgotPasswordModal from '../components/SuperAdminForgotPasswordModal.jsx';

export default function AdminPage() {
  const { user, authReady, setAuthSession, lang, notify } = useStore();
  const [tab, setTab] = useState('orders');
  const [dataLoading, setDataLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [wilayas, setWilayas] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [canManageAdmins, setCanManageAdmins] = useState(false);

  // First-run primary admin bootstrap state
  const [bootstrapLoading, setBootstrapLoading] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [bootstrapError, setBootstrapError] = useState('');
  const [bootstrapSubmitting, setBootstrapSubmitting] = useState(false);
  const [showBootstrapPwd, setShowBootstrapPwd] = useState(false);
  const [bootstrapForm, setBootstrapForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    wilayaCode: '16',
    password: '',
    confirmPassword: '',
  });

  // Admin team management state (Primary Admin only)
  const [adminActionMode, setAdminActionMode] = useState('create');
  const [adminError, setAdminError] = useState('');
  const [adminSubmitting, setAdminSubmitting] = useState(false);
  const [showNewAdminPwd, setShowNewAdminPwd] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    wilayaCode: '16',
    password: '',
  });
  const [promoteEmail, setPromoteEmail] = useState('');
  const [pendingAdminAction, setPendingAdminAction] = useState(null); // { id, type: 'revoke' | 'delete' }
  const [passwordModalTarget, setPasswordModalTarget] = useState(null); // { id, full_name, email, isSelf }
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewModalPwd, setShowNewModalPwd] = useState(false);
  const [editAdminTarget, setEditAdminTarget] = useState(null); // { id, isSelf, originalEmail }
  const [editAdminForm, setEditAdminForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    wilayaCode: '',
    commune: '',
    address: '',
  });
  const [editAdminError, setEditAdminError] = useState('');
  const [editAdminSaving, setEditAdminSaving] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [pendingDeleteProductId, setPendingDeleteProductId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [newProd, setNewProd] = useState({
    categoryId: 1,
    audience: 'woman',
    nameFr: '',
    nameAr: '',
    nameEn: '',
    brand: 'BON PRIX',
    priceDzd: 2500,
    purchasePriceDzd: 1500,
    stock: 25,
    volumeLabel: '50 ml',
    descriptionFr: '',
    imageUrl: '/images/skincare-serum.jpg',
  });
  const [editingProd, setEditingProd] = useState(null);
  const [wilayaSearch, setWilayaSearch] = useState('');
  const [editingWilaya, setEditingWilaya] = useState(null);
  const [wilayaSaving, setWilayaSaving] = useState(false);
  const [salesSearch, setSalesSearch] = useState('');
  const [salesFilter, setSalesFilter] = useState('all'); // 'all' | 'sold' | 'unsold'
  const [salesOrder, setSalesOrder] = useState('desc'); // 'desc' (most->least) | 'asc' (least->most)
  const [salesPage, setSalesPage] = useState(1);
  const [salesShowAll, setSalesShowAll] = useState(false);

  async function loadPublicSetup() {
    setBootstrapLoading(true);
    try {
      const [statusRes, wilayaRes] = await Promise.all([
        api.adminBootstrapStatus(),
        api.getWilayas(),
      ]);
      setNeedsBootstrap(Boolean(statusRes.needsBootstrap));
      setWilayas(wilayaRes.wilayas || []);
    } catch {
      setNeedsBootstrap(false);
    } finally {
      setBootstrapLoading(false);
    }
  }

  async function loadAll() {
    setDataLoading(true);
    try {
      const [d, o, p, c, b, w, a] = await Promise.all([
        api.adminDashboard(),
        api.adminOrders(),
        api.adminProducts(),
        api.getCategories(),
        api.getBrands(),
        api.adminWilayas(),
        api.adminListAdmins(),
      ]);
      setDashboard(d);
      setOrders(o.orders || []);
      setProducts(p.products || []);
      setCategories(c.categories || []);
      setBrands(b.brands || []);
      setWilayas(w.wilayas || []);
      setAdmins(a.admins || []);
      setCanManageAdmins(Boolean(a.canManageAdmins));
    } catch (err) {
      notify(err.message);
    } finally {
      setDataLoading(false);
    }
  }

  useEffect(() => {
    if (!authReady) return;
    if (user?.role === 'admin') {
      setBootstrapLoading(false);
      setNeedsBootstrap(false);
      loadAll();
    } else {
      loadPublicSetup();
    }
  }, [authReady, user?.id, user?.role]);

  const SALES_PAGE_SIZE = 10;

  const productSales = useMemo(() => {
    const list = Array.isArray(dashboard?.productSales) ? dashboard.productSales : [];
    return list.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      units_sold: Number(item.units_sold || 0),
      orders_count: Number(item.orders_count || 0),
      revenue_dzd: Number(item.revenue_dzd || 0),
      profit_dzd: Number(item.profit_dzd || 0),
      stock: Number(item.stock || 0),
      price_dzd: Number(item.price_dzd || 0),
    }));
  }, [dashboard]);

  const maxUnitsSold = useMemo(
    () => Math.max(1, ...productSales.map((p) => p.units_sold)),
    [productSales]
  );

  const salesSummaryStats = useMemo(() => {
    const soldProductsCount = productSales.filter((p) => p.units_sold > 0).length;
    const unsoldProductsCount = productSales.length - soldProductsCount;
    const topProduct = productSales.length > 0 && productSales[0].units_sold > 0 ? productSales[0] : null;
    return {
      totalCount: productSales.length,
      soldProductsCount,
      unsoldProductsCount,
      topProduct,
    };
  }, [productSales]);

  const filteredProductSales = useMemo(() => {
    const q = salesSearch.trim().toLowerCase();
    const base = productSales.filter((p) => {
      if (salesFilter === 'sold' && p.units_sold <= 0) return false;
      if (salesFilter === 'unsold' && p.units_sold > 0) return false;
      if (!q) return true;
      return (
        String(p.name_fr || '').toLowerCase().includes(q) ||
        String(p.name_ar || '').toLowerCase().includes(q) ||
        String(p.name_en || '').toLowerCase().includes(q) ||
        String(p.sku || '').toLowerCase().includes(q) ||
        String(p.brand || '').toLowerCase().includes(q) ||
        String(p.category_name_fr || '').toLowerCase().includes(q)
      );
    });
    return salesOrder === 'asc' ? [...base].reverse() : base;
  }, [productSales, salesSearch, salesFilter, salesOrder]);

  const salesTotalPages = Math.max(1, Math.ceil(filteredProductSales.length / SALES_PAGE_SIZE));
  const safeSalesPage = Math.min(salesPage, salesTotalPages);

  const visibleProductSales = useMemo(() => {
    if (salesShowAll) return filteredProductSales;
    const start = (safeSalesPage - 1) * SALES_PAGE_SIZE;
    return filteredProductSales.slice(start, start + SALES_PAGE_SIZE);
  }, [filteredProductSales, salesShowAll, safeSalesPage]);

  const salesTotals = useMemo(
    () =>
      filteredProductSales.reduce(
        (acc, p) => {
          acc.units += p.units_sold;
          acc.revenue += p.revenue_dzd;
          acc.profit += p.profit_dzd;
          return acc;
        },
        { units: 0, revenue: 0, profit: 0 }
      ),
    [filteredProductSales]
  );

  async function handleBootstrapSubmit(e) {
    e.preventDefault();
    setBootstrapError('');

    if (bootstrapForm.password.length < 8) {
      setBootstrapError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (bootstrapForm.password !== bootstrapForm.confirmPassword) {
      setBootstrapError('Les mots de passe ne correspondent pas.');
      return;
    }

    setBootstrapSubmitting(true);
    try {
      const res = await api.adminBootstrap({
        fullName: bootstrapForm.fullName,
        email: bootstrapForm.email,
        phone: bootstrapForm.phone,
        wilayaCode: bootstrapForm.wilayaCode,
        password: bootstrapForm.password,
      });
      setAuthSession(res.token, res.user);
      setNeedsBootstrap(false);
      notify('Compte Administrateur Principal créé avec succès !');
    } catch (err) {
      setBootstrapError(err.message || 'Impossible de créer le premier administrateur.');
    } finally {
      setBootstrapSubmitting(false);
    }
  }

  if (!authReady || (user?.role !== 'admin' && bootstrapLoading)) {
    return (
      <main className="container section" style={{ maxWidth: 580 }} aria-busy="true">
        <div className="panel" style={{ padding: 32, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="skeleton-shimmer" style={{ width: 38, height: 38, borderRadius: '50%' }} />
            <div style={{ display: 'grid', gap: 6, flex: 1 }}>
              <div className="skeleton-shimmer" style={{ width: '60%', height: 20, borderRadius: 4 }} />
              <div className="skeleton-shimmer" style={{ width: '85%', height: 13, borderRadius: 3 }} />
            </div>
          </div>
          <div className="skeleton-shimmer" style={{ width: '100%', height: 42, borderRadius: 8, marginTop: 8 }} />
        </div>
      </main>
    );
  }

  if (user?.role === 'admin' && (!dashboard || (dataLoading && orders.length === 0))) {
    return <AdminSkeleton />;
  }

  if (!user || user.role !== 'admin') {
    if (needsBootstrap) {
      return (
        <main className="container section" style={{ maxWidth: 620 }}>
          <div className="panel" style={{ padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span className="admin-role-badge primary">
                <Crown size={14} /> Initialisation • 0 Administrateur actif
              </span>
            </div>

            <h1 className="serif" style={{ fontSize: '2.1rem', color: 'var(--cedar)', marginBottom: 8 }}>
              Créer le Premier Administrateur
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.94rem', marginBottom: 18 }}>
              Tous les anciens privilèges administrateur ont été réinitialisés. Ce premier compte
              deviendra l’<strong>Administrateur Principal (Fondateur)</strong> et sera le seul
              autorisé à créer, promouvoir ou révoquer d’autres administrateurs sur la plateforme.
            </p>

            {user && (
              <div className="admin-callout" style={{ marginBottom: 18 }}>
                <Shield size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--cedar)' }} />
                <div>
                  Vous êtes actuellement connecté en tant que client (<strong>{user.email}</strong>).
                  Utilisez un email administrateur dédié ci-dessous pour activer l’espace
                  d’administration.
                </div>
              </div>
            )}

            {bootstrapError && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: '#fee2e2',
                  color: '#991b1b',
                  marginBottom: 16,
                  fontSize: '0.9rem',
                }}
              >
                {bootstrapError}
              </div>
            )}

            <form onSubmit={handleBootstrapSubmit} className="form-grid">
              <div className="field">
                <label>Nom complet *</label>
                <input
                  className="text-input"
                  required
                  minLength={2}
                  placeholder="Ex: Sofiane Brahimi"
                  value={bootstrapForm.fullName}
                  onChange={(e) =>
                    setBootstrapForm({ ...bootstrapForm, fullName: e.target.value })
                  }
                />
              </div>

              <div className="field">
                <label>Téléphone mobile (05 / 06 / 07) *</label>
                <input
                  className="text-input"
                  required
                  placeholder="0661234567"
                  value={bootstrapForm.phone}
                  onChange={(e) => setBootstrapForm({ ...bootstrapForm, phone: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Email administrateur *</label>
                <input
                  type="email"
                  className="text-input"
                  required
                  placeholder="admin@bonprix.dz"
                  value={bootstrapForm.email}
                  onChange={(e) => setBootstrapForm({ ...bootstrapForm, email: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Wilaya</label>
                <select
                  className="select-input"
                  value={bootstrapForm.wilayaCode}
                  onChange={(e) =>
                    setBootstrapForm({ ...bootstrapForm, wilayaCode: e.target.value })
                  }
                >
                  {wilayas.map((w) => (
                    <option key={w.code} value={w.code}>
                      {w.code} - {w.name_fr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Mot de passe (min. 8 caractères) *</label>
                <div className="admin-password-wrap">
                  <input
                    type={showBootstrapPwd ? 'text' : 'password'}
                    className="text-input"
                    required
                    minLength={8}
                    value={bootstrapForm.password}
                    onChange={(e) =>
                      setBootstrapForm({ ...bootstrapForm, password: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="admin-password-toggle"
                    onClick={() => setShowBootstrapPwd((v) => !v)}
                    aria-label={showBootstrapPwd ? 'Masquer' : 'Afficher'}
                  >
                    {showBootstrapPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="field">
                <label>Confirmer le mot de passe *</label>
                <input
                  type={showBootstrapPwd ? 'text' : 'password'}
                  className="text-input"
                  required
                  minLength={8}
                  value={bootstrapForm.confirmPassword}
                  onChange={(e) =>
                    setBootstrapForm({ ...bootstrapForm, confirmPassword: e.target.value })
                  }
                />
              </div>

              <div className="field full" style={{ marginTop: 6 }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={bootstrapSubmitting}
                  style={{ width: '100%' }}
                >
                  <ShieldCheck size={17} />
                  {bootstrapSubmitting
                    ? 'Activation en cours...'
                    : 'Activer mon compte Administrateur Principal'}
                </button>
              </div>
            </form>
          </div>
        </main>
      );
    }

    return (
      <main className="container section" style={{ maxWidth: 560 }}>
        <div className="panel" style={{ textAlign: 'center', padding: 36 }}>
          <div style={{ display: 'inline-flex', padding: 12, borderRadius: '50%', background: 'var(--bg-soft)', marginBottom: 14 }}>
            <Lock size={24} color="var(--cedar)" />
          </div>
          <h1 className="serif" style={{ fontSize: '2rem', color: 'var(--cedar)', marginBottom: 10 }}>
            Espace Administration
          </h1>
          <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
            Accès réservé aux administrateurs autorisés par l’Administrateur Principal de BON PRIX.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/account?redirect=/admin" className="btn btn-primary">
              Connexion Administrateur
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setForgotModalOpen(true)}
            >
              <KeyRound size={15} /> Mot de passe oublié ?
            </button>
          </div>
        </div>
        <SuperAdminForgotPasswordModal
          open={forgotModalOpen}
          defaultEmail=""
          onClose={() => setForgotModalOpen(false)}
          onSuccess={(res) => {
            if (res?.token && res?.user) {
              setAuthSession(res.token, res.user);
              notify(res.message || 'Mot de passe réinitialisé avec succès !');
            }
          }}
        />
      </main>
    );
  }

  async function handleStatusChange(orderId, status) {
    try {
      await api.adminUpdateOrderStatus(orderId, status);
      notify(`Statut mis à jour : ${status}`);
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    try {
      await api.adminCreateProduct(newProd);
      notify('Nouveau produit enregistré !');
      setNewProd({ ...newProd, nameFr: '', nameAr: '', nameEn: '', descriptionFr: '' });
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleQuickStock(product, delta) {
    try {
      await api.adminUpdateProduct(product.id, { stock: Math.max(0, Number(product.stock) + delta) });
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleToggleProductVisibility(product) {
    const isCurrentlyActive = product.is_active !== false && product.is_active !== 0;
    const nextActive = !isCurrentlyActive;
    try {
      await api.adminUpdateProduct(product.id, { isActive: nextActive });
      notify(
        nextActive
          ? `Produit "${product.name_fr}" visible en boutique.`
          : `Produit "${product.name_fr}" masqué de la boutique.`
      );
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  async function handleRemoveProduct(product) {
    try {
      await api.adminDeleteProduct(product.id);
      setPendingDeleteProductId(null);
      notify(`Produit "${product.name_fr}" supprimé.`);
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  function startEditProduct(product) {
    setEditingProd({
      id: product.id,
      categoryId: product.category_id || 1,
      audience: product.audience || 'woman',
      sku: product.sku || '',
      brand: product.brand || '',
      nameFr: product.name_fr || '',
      nameAr: product.name_ar || '',
      nameEn: product.name_en || '',
      subtitleFr: product.subtitle_fr || '',
      descriptionFr: product.description_fr || '',
      descriptionAr: product.description_ar || '',
      descriptionEn: product.description_en || '',
      ingredients: product.ingredients || '',
      skinType: product.skin_type || '',
      volumeLabel: product.volume_label || '',
      priceDzd: product.price_dzd,
      purchasePriceDzd: product.purchase_price_dzd ?? 0,
      compareAtDzd: product.compare_at_dzd ?? '',
      stock: product.stock,
      imageUrl: product.image_url || '/images/skincare-serum.jpg',
      isFeatured: Boolean(product.is_featured),
      isBestseller: Boolean(product.is_bestseller),
      isActive: product.is_active !== false && product.is_active !== 0,
    });
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingProd) return;
    try {
      const { id, ...payload } = editingProd;
      await api.adminUpdateProduct(id, payload);
      notify(`Produit "${editingProd.nameFr}" mis à jour !`);
      setEditingProd(null);
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  function startEditWilaya(w) {
    setEditingWilaya({
      code: w.code,
      nameFr: w.name_fr,
      nameAr: w.name_ar,
      homeFeeDzd: w.home_fee_dzd,
      stopdeskFeeDzd: w.stopdesk_fee_dzd,
      estimatedDays: w.estimated_days || '2-4 jours',
      isActive: w.is_active !== false && w.is_active !== 0,
    });
  }

  async function handleSaveWilaya(e) {
    e.preventDefault();
    if (!editingWilaya) return;
    setWilayaSaving(true);
    try {
      await api.adminUpdateWilaya(editingWilaya.code, {
        homeFeeDzd: Number(editingWilaya.homeFeeDzd),
        stopdeskFeeDzd: Number(editingWilaya.stopdeskFeeDzd),
        estimatedDays: editingWilaya.estimatedDays,
        isActive: Boolean(editingWilaya.isActive),
      });
      notify(`Tarifs mis à jour pour ${editingWilaya.code} - ${editingWilaya.nameFr} !`);
      setEditingWilaya(null);
      loadAll();
    } catch (err) {
      notify(err.message);
    } finally {
      setWilayaSaving(false);
    }
  }

  async function handleCreateAdmin(e) {
    e.preventDefault();
    setAdminError('');
    if (newAdminForm.password.length < 8) {
      setAdminError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setAdminSubmitting(true);
    try {
      const res = await api.adminCreateAdmin(newAdminForm);
      notify(`Nouvel administrateur créé : ${res.admin.full_name}`);
      setNewAdminForm({
        fullName: '',
        email: '',
        phone: '',
        wilayaCode: '16',
        password: '',
      });
      loadAll();
    } catch (err) {
      setAdminError(err.message);
    } finally {
      setAdminSubmitting(false);
    }
  }

  async function handlePromoteAdmin(e) {
    e.preventDefault();
    setAdminError('');
    setAdminSubmitting(true);
    try {
      const res = await api.adminPromoteAdmin(promoteEmail);
      notify(`${res.admin.full_name} est maintenant administrateur !`);
      setPromoteEmail('');
      loadAll();
    } catch (err) {
      setAdminError(err.message);
    } finally {
      setAdminSubmitting(false);
    }
  }

  async function handleConfirmAdminAction(action) {
    try {
      if (action.type === 'revoke') {
        await api.adminRevokeAdmin(action.id);
        notify('Privilèges administrateur révoqués.');
      } else {
        await api.adminDeleteAdmin(action.id);
        notify('Compte administrateur supprimé.');
      }
      setPendingAdminAction(null);
      loadAll();
    } catch (err) {
      notify(err.message);
    }
  }

  function openPasswordModal(targetAdmin) {
    const isSelf = Number(targetAdmin.id) === Number(user.id);
    setPasswordModalTarget({
      id: targetAdmin.id,
      full_name: targetAdmin.full_name,
      email: targetAdmin.email,
      isSelf,
    });
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setPasswordError('');
    setShowCurrentPwd(false);
    setShowNewModalPwd(false);
  }

  async function handleSubmitPasswordChange(e) {
    e.preventDefault();
    if (!passwordModalTarget) return;
    setPasswordError('');

    if (passwordModalTarget.isSelf && !passwordForm.currentPassword) {
      setPasswordError('Veuillez saisir votre mot de passe actuel.');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas.');
      return;
    }

    setPasswordSaving(true);
    try {
      const payload = passwordModalTarget.isSelf
        ? {
            currentPassword: passwordForm.currentPassword,
            newPassword: passwordForm.newPassword,
          }
        : {
            newPassword: passwordForm.newPassword,
          };
      const res = await api.adminChangePassword(passwordModalTarget.id, payload);
      notify(res.message || 'Mot de passe mis à jour avec succès !');
      setPasswordModalTarget(null);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordError(err.message || 'Impossible de mettre à jour le mot de passe.');
    } finally {
      setPasswordSaving(false);
    }
  }

  function openEditAdminModal(targetAdmin) {
    if (!targetAdmin) return;
    const isSelf = Number(targetAdmin.id) === Number(user.id);
    setEditAdminTarget({
      id: targetAdmin.id,
      isSelf,
      originalEmail: targetAdmin.email || '',
    });
    setEditAdminForm({
      fullName: targetAdmin.full_name || '',
      email: targetAdmin.email || '',
      phone: targetAdmin.phone || '',
      wilayaCode: targetAdmin.wilaya_code || '',
      commune: targetAdmin.commune || '',
      address: targetAdmin.address || '',
    });
    setEditAdminError('');
  }

  async function handleSubmitEditAdmin(e) {
    e.preventDefault();
    if (!editAdminTarget) return;
    setEditAdminError('');

    if (!editAdminForm.fullName || editAdminForm.fullName.trim().length < 2) {
      setEditAdminError('Le nom complet doit contenir au moins 2 caractères.');
      return;
    }
    if (!editAdminForm.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editAdminForm.email.trim())) {
      setEditAdminError('Veuillez saisir une adresse email valide.');
      return;
    }

    setEditAdminSaving(true);
    try {
      const res = await api.adminUpdateProfile(editAdminTarget.id, editAdminForm);
      if (res.token && res.user) {
        setAuthSession(res.token, res.user);
      }
      notify(res.message || 'Données administrateur mises à jour !');
      setEditAdminTarget(null);
      loadAll();
    } catch (err) {
      setEditAdminError(err.message || 'Impossible de mettre à jour les informations.');
    } finally {
      setEditAdminSaving(false);
    }
  }

  const isPrimaryAdmin = Boolean(user.is_primary_admin) || canManageAdmins;

  const productTotals = products.reduce(
    (acc, p) => {
      const purchase = Number(p.purchase_price_dzd || 0);
      const sell = Number(p.price_dzd || 0);
      const margin = sell - purchase;
      const stock = Number(p.stock || 0);
      acc.unitPurchase += purchase;
      acc.unitSell += sell;
      acc.unitMargin += margin;
      acc.stock += stock;
      acc.stockPurchase += purchase * stock;
      acc.stockSell += sell * stock;
      acc.stockMargin += margin * stock;
      return acc;
    },
    {
      unitPurchase: 0,
      unitSell: 0,
      unitMargin: 0,
      stock: 0,
      stockPurchase: 0,
      stockSell: 0,
      stockMargin: 0,
    }
  );

  const orderedCategories = categories
    .filter((c) => !c.parent_id)
    .flatMap((parent) => [
      parent,
      ...categories.filter((sub) => sub.parent_id === parent.id),
    ]);

  function getLocalizedSalesName(item) {
    if (lang === 'ar' && item.name_ar) return item.name_ar;
    if (lang === 'en' && item.name_en) return item.name_en;
    return item.name_fr;
  }

  function getLocalizedSalesCategory(item) {
    if (lang === 'ar' && item.category_name_ar) return item.category_name_ar;
    if (lang === 'en' && item.category_name_en) return item.category_name_en;
    return item.category_name_fr;
  }

  return (
    <main className="container section">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 22,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h1 className="serif" style={{ fontSize: '2.2rem', color: 'var(--cedar)' }}>
            Tableau de Bord — BON PRIX
          </h1>
          <span className={`admin-role-badge ${isPrimaryAdmin ? 'primary' : 'secondary'}`}>
            {isPrimaryAdmin ? <Crown size={14} /> : <Shield size={14} />}
            {isPrimaryAdmin ? 'Administrateur Principal' : 'Administrateur'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() =>
              openEditAdminModal(admins.find((a) => Number(a.id) === Number(user.id)) || user)
            }
          >
            <Pencil size={14} /> Modifier mes infos
          </button>
          {isPrimaryAdmin && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => openPasswordModal(user)}
            >
              <KeyRound size={14} /> Mot de passe
            </button>
          )}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={loadAll}
            disabled={dataLoading}
          >
            <RefreshCw size={14} className={dataLoading ? 'spin' : ''} /> Actualiser
          </button>
        </div>
      </div>

      {dashboard?.summary && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div className="panel">
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Chiffre d’affaires</span>
            <h2 style={{ fontSize: '1.65rem', color: 'var(--cedar)', marginTop: 4 }}>
              {formatDzd(dashboard.summary.total_revenue_dzd || 0, lang)}
            </h2>
          </div>
          <div className="panel">
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
              Bénéfice net (Ventes − Gros)
            </span>
            <h2
              style={{
                fontSize: '1.65rem',
                color:
                  Number(dashboard.summary.realized_profit_dzd || 0) >= 0
                    ? 'var(--success)'
                    : 'var(--danger)',
                marginTop: 4,
              }}
            >
              {Number(dashboard.summary.realized_profit_dzd || 0) >= 0 ? '+' : ''}
              {formatDzd(dashboard.summary.realized_profit_dzd || 0, lang)}
            </h2>
            <small style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
              Achat gros vendu : {formatDzd(dashboard.summary.sold_purchase_dzd || 0, lang)}
            </small>
          </div>
          <div className="panel">
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
              Marge potentielle (Stock)
            </span>
            <h2 style={{ fontSize: '1.65rem', color: 'var(--cedar)', marginTop: 4 }}>
              {Number(dashboard.summary.inventory_profit_dzd || 0) >= 0 ? '+' : ''}
              {formatDzd(dashboard.summary.inventory_profit_dzd || 0, lang)}
            </h2>
            <small style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
              Capital gros : {formatDzd(dashboard.summary.inventory_purchase_dzd || 0, lang)}
            </small>
          </div>
          <div className="panel">
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Commandes totales</span>
            <h2 style={{ fontSize: '1.65rem', marginTop: 4 }}>{dashboard.summary.total_orders || 0}</h2>
          </div>
          <div className="panel">
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>En attente</span>
            <h2 style={{ fontSize: '1.65rem', color: 'var(--terracotta)', marginTop: 4 }}>
              {dashboard.summary.pending_orders || 0}
            </h2>
          </div>
          <div className="panel">
            <span style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Livrées</span>
            <h2 style={{ fontSize: '1.65rem', color: 'var(--success)', marginTop: 4 }}>
              {dashboard.summary.delivered_orders || 0}
            </h2>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { id: 'orders', label: `Commandes (${orders.length})` },
          { id: 'products', label: `Produits (${products.length})` },
          { id: 'sales', label: `Classement ventes (${productSales.length})` },
          { id: 'wilayas', label: `Tarifs 58 Wilayas (${wilayas.length})` },
          { id: 'admins', label: `Administrateurs (${admins.length})` },
        ].map((tItem) => (
          <button
            key={tItem.id}
            type="button"
            className={`btn btn-sm ${tab === tItem.id ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setTab(tItem.id)}
          >
            {tItem.id === 'admins' && <Users size={14} />}
            {tItem.label}
          </button>
        ))}
      </div>

      {tab === 'sales' && (
        <section
          className="panel"
          style={{ marginBottom: 24, display: 'grid', gap: 18 }}
          aria-labelledby="sales-ranking-heading"
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <h2
                id="sales-ranking-heading"
                className="serif"
                style={{ fontSize: '1.5rem', color: 'var(--cedar)', lineHeight: 1.2 }}
              >
                Classement des ventes produits —{' '}
                {salesOrder === 'desc'
                  ? 'Du plus vendu au moins vendu'
                  : 'Du moins vendu au plus vendu'}
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.86rem', marginTop: 3 }}>
                Performance de tous les produits du catalogue par quantité vendue (commandes annulées exclues).
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                onClick={() => {
                  setSalesOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
                  setSalesPage(1);
                }}
              >
                <ArrowUpDown size={14} />
                {salesOrder === 'desc' ? 'Plus vendus → Moins vendus' : 'Moins vendus → Plus vendus'}
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: 16,
              paddingTop: 14,
              paddingBottom: 14,
              borderTop: '1px solid var(--border)',
              borderBottom: '1px solid var(--border)',
            }}
          >
            <div>
              <span style={{ color: 'var(--muted)', fontSize: '0.78rem', display: 'block' }}>
                Produits suivis
              </span>
              <strong className="tabular-nums" style={{ fontSize: '1.1rem', color: 'var(--ink)' }}>
                {salesSummaryStats.totalCount}
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--muted)', fontSize: '0.78rem', display: 'block' }}>
                Produits avec ventes
              </span>
              <strong className="tabular-nums" style={{ fontSize: '1.1rem', color: 'var(--cedar)' }}>
                {salesSummaryStats.soldProductsCount}
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--muted)', fontSize: '0.78rem', display: 'block' }}>
                Produits sans vente (0)
              </span>
              <strong className="tabular-nums" style={{ fontSize: '1.1rem', color: 'var(--terracotta)' }}>
                {salesSummaryStats.unsoldProductsCount}
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--muted)', fontSize: '0.78rem', display: 'block' }}>
                N°1 le plus vendu
              </span>
              <strong
                style={{
                  fontSize: '0.96rem',
                  color: 'var(--cedar)',
                  display: 'block',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={salesSummaryStats.topProduct ? getLocalizedSalesName(salesSummaryStats.topProduct) : ''}
              >
                {salesSummaryStats.topProduct
                  ? `${getLocalizedSalesName(salesSummaryStats.topProduct)} (${salesSummaryStats.topProduct.units_sold})`
                  : 'Aucune vente enregistrée'}
              </strong>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div className="search-box" style={{ maxWidth: 340, flex: '1 1 240px' }}>
              <Search size={16} color="var(--muted)" />
              <input
                type="text"
                placeholder="Rechercher produit, SKU, marque..."
                value={salesSearch}
                onChange={(e) => {
                  setSalesSearch(e.target.value);
                  setSalesPage(1);
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `Tous (${productSales.length})` },
                { id: 'sold', label: `Avec ventes (${salesSummaryStats.soldProductsCount})` },
                { id: 'unsold', label: `0 vente (${salesSummaryStats.unsoldProductsCount})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`btn btn-sm ${salesFilter === f.id ? 'btn-primary' : 'btn-outline'}`}
                  style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                  onClick={() => {
                    setSalesFilter(f.id);
                    setSalesPage(1);
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            {dataLoading ? (
              <AdminTableSkeleton rows={6} cols={7} />
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Rang</th>
                    <th>Produit</th>
                    <th style={{ textAlign: 'end' }}>Prix</th>
                    <th style={{ textAlign: 'end' }}>Stock</th>
                    <th style={{ textAlign: 'end' }}>Commandes</th>
                    <th>Quantité vendue</th>
                    <th style={{ textAlign: 'end' }}>Chiffre d’affaires</th>
                    <th style={{ textAlign: 'end' }}>Marge nette</th>
                  </tr>
                  {filteredProductSales.length > 0 && (
                    <tr style={{ background: 'var(--bg-soft)' }}>
                      <td
                        colSpan={4}
                        style={{
                          fontWeight: 700,
                          color: 'var(--cedar)',
                          borderBottom: '2px solid var(--border)',
                        }}
                      >
                        Total sélection ({filteredProductSales.length} produit
                        {filteredProductSales.length > 1 ? 's' : ''})
                      </td>
                      <td
                        style={{
                          borderBottom: '2px solid var(--border)',
                          textAlign: 'end',
                          color: 'var(--muted)',
                        }}
                      >
                        —
                      </td>
                      <td
                        className="tabular-nums"
                        style={{
                          borderBottom: '2px solid var(--border)',
                          fontWeight: 700,
                          color: 'var(--cedar)',
                        }}
                      >
                        {salesTotals.units} unité{salesTotals.units > 1 ? 's' : ''}
                      </td>
                      <td
                        className="tabular-nums"
                        style={{
                          borderBottom: '2px solid var(--border)',
                          textAlign: 'end',
                          fontWeight: 700,
                          color: 'var(--cedar)',
                        }}
                      >
                        {formatDzd(salesTotals.revenue, lang)}
                      </td>
                      <td
                        className="tabular-nums"
                        style={{
                          borderBottom: '2px solid var(--border)',
                          textAlign: 'end',
                          fontWeight: 700,
                          color: salesTotals.profit >= 0 ? 'var(--success)' : 'var(--danger)',
                        }}
                      >
                        {salesTotals.profit >= 0 ? '+' : ''}
                        {formatDzd(salesTotals.profit, lang)}
                      </td>
                    </tr>
                  )}
                </thead>
                <tbody>
                  {visibleProductSales.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>
                        <div style={{ display: 'grid', gap: 10, justifyItems: 'center' }}>
                          <span>Aucun produit ne correspond à ces critères.</span>
                          {(salesSearch || salesFilter !== 'all') && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => {
                                setSalesSearch('');
                                setSalesFilter('all');
                                setSalesPage(1);
                              }}
                            >
                              Réinitialiser les filtres
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    visibleProductSales.map((p) => {
                      const pct =
                        p.units_sold > 0
                          ? Math.max(4, Math.round((p.units_sold / maxUnitsSold) * 100))
                          : 0;
                      const isActive = p.is_active !== false && p.is_active !== 0;
                      const productName = getLocalizedSalesName(p);
                      const categoryName = getLocalizedSalesCategory(p);
                      return (
                        <tr key={p.id} style={{ opacity: isActive ? 1 : 0.65 }}>
                          <td
                            className="tabular-nums"
                            style={{
                              fontWeight: 700,
                              color: p.rank <= 3 && p.units_sold > 0 ? 'var(--cedar)' : 'var(--muted)',
                            }}
                          >
                            #{p.rank}
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {p.image_url ? (
                                <img
                                  src={p.image_url}
                                  alt={productName}
                                  referrerPolicy="no-referrer"
                                  style={{
                                    width: 40,
                                    height: 40,
                                    objectFit: 'cover',
                                    borderRadius: 6,
                                    border: '1px solid var(--border)',
                                    flexShrink: 0,
                                    background: 'var(--bg-soft)',
                                  }}
                                />
                              ) : (
                                <div
                                  style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 6,
                                    border: '1px solid var(--border)',
                                    background: 'var(--bg-soft)',
                                    display: 'grid',
                                    placeItems: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  <Package size={16} color="var(--muted)" />
                                </div>
                              )}
                              <div style={{ minWidth: 0 }}>
                                <strong style={{ display: 'block' }}>{productName}</strong>
                                <small style={{ color: 'var(--muted)', fontSize: '0.76rem' }}>
                                  {[p.brand, p.sku, categoryName, !isActive ? 'Masqué' : '']
                                    .filter(Boolean)
                                    .join(' · ')}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td className="tabular-nums" style={{ textAlign: 'end' }}>
                            {formatDzd(p.price_dzd, lang)}
                          </td>
                          <td
                            className="tabular-nums"
                            style={{
                              textAlign: 'end',
                              color:
                                p.stock === 0
                                  ? 'var(--danger)'
                                  : p.stock <= 10
                                    ? '#b45309'
                                    : 'var(--ink)',
                              fontWeight: p.stock <= 10 ? 600 : 400,
                            }}
                          >
                            {p.stock === 0
                              ? '0 (Épuisé)'
                              : p.stock <= 10
                                ? `Faible (${p.stock})`
                                : p.stock}
                          </td>
                          <td className="tabular-nums" style={{ textAlign: 'end' }}>
                            {p.orders_count}
                          </td>
                          <td style={{ minWidth: 150 }}>
                            <div style={{ display: 'grid', gap: 5 }}>
                              <strong
                                className="tabular-nums"
                                style={{
                                  color: p.units_sold > 0 ? 'var(--cedar)' : 'var(--muted)',
                                }}
                              >
                                {p.units_sold} unité{p.units_sold > 1 ? 's' : ''}
                              </strong>
                              <div
                                style={{
                                  height: 5,
                                  width: '100%',
                                  background: 'var(--bg-soft)',
                                  borderRadius: 999,
                                  overflow: 'hidden',
                                }}
                              >
                                <div
                                  style={{
                                    height: '100%',
                                    width: `${pct}%`,
                                    background: p.units_sold > 0 ? 'var(--cedar)' : 'transparent',
                                    borderRadius: 999,
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="tabular-nums" style={{ textAlign: 'end', fontWeight: 600 }}>
                            {formatDzd(p.revenue_dzd, lang)}
                          </td>
                          <td
                            className="tabular-nums"
                            style={{
                              textAlign: 'end',
                              fontWeight: 600,
                              color:
                                p.profit_dzd > 0
                                  ? 'var(--success)'
                                  : p.profit_dzd < 0
                                    ? 'var(--danger)'
                                    : 'var(--muted)',
                            }}
                          >
                            {p.profit_dzd > 0 ? '+' : ''}
                            {formatDzd(p.profit_dzd, lang)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>

          {filteredProductSales.length > 0 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                paddingTop: 4,
              }}
            >
              <span className="tabular-nums" style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>
                {salesShowAll
                  ? `Affichage complet : ${filteredProductSales.length} produit${filteredProductSales.length > 1 ? 's' : ''}`
                  : `Affichage ${(safeSalesPage - 1) * SALES_PAGE_SIZE + 1}–${Math.min(safeSalesPage * SALES_PAGE_SIZE, filteredProductSales.length)} sur ${filteredProductSales.length} produit${filteredProductSales.length > 1 ? 's' : ''}`}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {!salesShowAll && salesTotalPages > 1 && (
                  <>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={safeSalesPage <= 1}
                      style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                      onClick={() => setSalesPage((prev) => Math.max(1, prev - 1))}
                    >
                      <ChevronLeft size={14} /> Précédent
                    </button>
                    <span
                      className="tabular-nums"
                      style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink)', padding: '0 4px' }}
                    >
                      Page {safeSalesPage} / {salesTotalPages}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={safeSalesPage >= salesTotalPages}
                      style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                      onClick={() => setSalesPage((prev) => Math.min(salesTotalPages, prev + 1))}
                    >
                      Suivant <ChevronRight size={14} />
                    </button>
                  </>
                )}
                {filteredProductSales.length > SALES_PAGE_SIZE && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                    onClick={() => {
                      setSalesShowAll((prev) => !prev);
                      setSalesPage(1);
                    }}
                  >
                    {salesShowAll
                      ? `Paginer (${SALES_PAGE_SIZE} / page)`
                      : `Tout afficher (${filteredProductSales.length})`}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'orders' && (
        <div className="panel table-wrap">
          {dataLoading ? (
            <AdminTableSkeleton rows={6} cols={6} />
          ) : (
            <table>
              <thead>
              <tr>
                <th>N°</th>
                <th>Client & Tél</th>
                <th>Wilaya</th>
                <th>Paiement</th>
                <th>Total</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: 24 }}>
                    Aucune commande pour le moment.
                  </td>
                </tr>
              ) : (
                orders.map((o) => {
                  const items = Array.isArray(o.items) ? o.items : [];
                  const orderMargin = items.reduce(
                    (sum, item) =>
                      sum +
                      (Number(item.unit_price_dzd || 0) - Number(item.unit_purchase_price_dzd || 0)) *
                        Number(item.quantity || 0),
                    0
                  );
                  return (
                    <tr
                      key={o.id}
                      onClick={() => setSelectedOrder(o)}
                      style={{ cursor: 'pointer', transition: 'background-color 0.15s' }}
                      title="Cliquer pour voir le détail des produits vendus"
                    >
                      <td><strong>{o.order_number}</strong></td>
                      <td>
                        {o.customer_name}
                        <br />
                        <small style={{ color: 'var(--muted)' }}>{o.customer_phone}</small>
                      </td>
                      <td>
                        {o.wilaya_code} {o.wilaya_name_fr}
                        <br />
                        <small style={{ color: 'var(--muted)' }}>
                          {o.delivery_type} • {o.commune}
                        </small>
                      </td>
                      <td>{String(o.payment_method || 'cod').toUpperCase()}</td>
                      <td>
                        <strong>{formatDzd(o.total_dzd, lang)}</strong>
                        {items.length > 0 && o.status !== 'cancelled' && (
                          <small
                            style={{
                              display: 'block',
                              color: orderMargin >= 0 ? 'var(--success)' : 'var(--danger)',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                            }}
                          >
                            Marge : {orderMargin >= 0 ? '+' : ''}
                            {formatDzd(orderMargin, lang)}
                          </small>
                        )}
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <select
                          className="select-input"
                          style={{ width: 'auto', padding: '6px 10px' }}
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        >
                          {['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          )}
        </div>
      )}

      {tab === 'products' && (
        <div style={{ display: 'grid', gap: 22 }}>
          <datalist id="admin-brands-list">
            {brands.map((b) => (
              <option key={b.name} value={b.name} />
            ))}
          </datalist>
          <form className="panel" onSubmit={handleCreateProduct}>
            <h3 className="serif" style={{ fontSize: '1.45rem', marginBottom: 14 }}>
              <Plus size={16} style={{ display: 'inline' }} /> Ajouter un produit cosmétique
            </h3>
            <div className="form-grid">
              <div className="field">
                <label>Univers</label>
                <select
                  className="select-input"
                  value={newProd.audience}
                  onChange={(e) => setNewProd({ ...newProd, audience: e.target.value })}
                >
                  <option value="woman">Femme</option>
                  <option value="man">Homme</option>
                  <option value="kids-babys">Enfants & Bébés</option>
                  <option value="unisex">Unisexe (Femme & Homme)</option>
                </select>
              </div>
              <div className="field">
                <label>Catégorie</label>
                <select
                  className="select-input"
                  value={newProd.categoryId}
                  onChange={(e) => setNewProd({ ...newProd, categoryId: Number(e.target.value) })}
                >
                  {orderedCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parent_id ? `↳ ${c.name_fr}` : c.name_fr}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Marque</label>
                <input
                  className="text-input"
                  list="admin-brands-list"
                  value={newProd.brand}
                  onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Nom (FR)</label>
                <input
                  className="text-input"
                  required
                  value={newProd.nameFr}
                  onChange={(e) => setNewProd({ ...newProd, nameFr: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Nom (AR)</label>
                <input
                  className="text-input"
                  dir="rtl"
                  value={newProd.nameAr}
                  onChange={(e) => setNewProd({ ...newProd, nameAr: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Nom (EN)</label>
                <input
                  className="text-input"
                  value={newProd.nameEn}
                  onChange={(e) => setNewProd({ ...newProd, nameEn: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Prix d’achat / Gros (DA) *</label>
                <input
                  type="number"
                  min={0}
                  className="text-input"
                  required
                  value={newProd.purchasePriceDzd}
                  onChange={(e) =>
                    setNewProd({ ...newProd, purchasePriceDzd: Number(e.target.value) })
                  }
                />
              </div>
              <div className="field">
                <label>Prix de vente (DA) *</label>
                <input
                  type="number"
                  min={0}
                  className="text-input"
                  required
                  value={newProd.priceDzd}
                  onChange={(e) => setNewProd({ ...newProd, priceDzd: Number(e.target.value) })}
                />
                <small
                  style={{
                    color:
                      Number(newProd.priceDzd || 0) - Number(newProd.purchasePriceDzd || 0) >= 0
                        ? 'var(--success)'
                        : 'var(--danger)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}
                >
                  Marge : {Number(newProd.priceDzd || 0) - Number(newProd.purchasePriceDzd || 0) >= 0 ? '+' : ''}
                  {formatDzd(
                    Number(newProd.priceDzd || 0) - Number(newProd.purchasePriceDzd || 0),
                    lang
                  )}
                </small>
              </div>
              <div className="field">
                <label>Stock initial</label>
                <input
                  type="number"
                  className="text-input"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Image</label>
                <select
                  className="select-input"
                  value={newProd.imageUrl}
                  onChange={(e) => setNewProd({ ...newProd, imageUrl: e.target.value })}
                >
                  <option value="/images/skincare-serum.jpg">Sérum / Soin Visage</option>
                  <option value="/images/makeup-collection.jpg">Maquillage</option>
                  <option value="/images/perfume-elixir.jpg">Parfum & Déodorant</option>
                  <option value="/images/epilation-shaving.jpg">Épilation & Rasage</option>
                  <option value="/images/hair-oil.jpg">Soin Capillaire</option>
                  <option value="/images/hammam-ritual.jpg">Mains, Pieds & Corps</option>
                  <option value="/images/universe-kids-babys.jpg">Enfants & Bébés / Lingettes</option>
                  <option value="/images/universe-man.jpg">Gamme Homme</option>
                  <option value="/images/universe-woman.jpg">Gamme Femme</option>
                  <option value="/images/gift-coffret.jpg">Coffret</option>
                </select>
              </div>
              <div className="field full">
                <label>Description</label>
                <textarea
                  className="text-input"
                  rows={2}
                  value={newProd.descriptionFr}
                  onChange={(e) => setNewProd({ ...newProd, descriptionFr: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>
              Enregistrer le produit
            </button>
          </form>

          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Produit</th>
                  <th>Catégorie</th>
                  <th>Prix d’achat (Gros)</th>
                  <th>Prix de vente</th>
                  <th>Marge</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
                <tr style={{ background: 'var(--bg-soft)' }}>
                  <td colSpan={3} style={{ fontWeight: 700, color: 'var(--cedar)', borderBottom: '2px solid var(--border)' }}>
                    Total ({products.length} produits)
                  </td>
                  <td style={{ borderBottom: '2px solid var(--border)' }}>
                    <strong>{formatDzd(productTotals.unitPurchase, lang)}</strong>
                    <br />
                    <small style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                      Stock : {formatDzd(productTotals.stockPurchase, lang)}
                    </small>
                  </td>
                  <td style={{ borderBottom: '2px solid var(--border)' }}>
                    <strong style={{ color: 'var(--cedar)' }}>
                      {formatDzd(productTotals.unitSell, lang)}
                    </strong>
                    <br />
                    <small style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                      Stock : {formatDzd(productTotals.stockSell, lang)}
                    </small>
                  </td>
                  <td style={{ borderBottom: '2px solid var(--border)' }}>
                    <strong
                      style={{
                        color: productTotals.unitMargin >= 0 ? 'var(--success)' : 'var(--danger)',
                      }}
                    >
                      {productTotals.unitMargin >= 0 ? '+' : ''}
                      {formatDzd(productTotals.unitMargin, lang)}
                    </strong>
                    <br />
                    <small
                      style={{
                        color: productTotals.stockMargin >= 0 ? 'var(--success)' : 'var(--danger)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}
                    >
                      Stock : {productTotals.stockMargin >= 0 ? '+' : ''}
                      {formatDzd(productTotals.stockMargin, lang)}
                    </small>
                  </td>
                  <td style={{ borderBottom: '2px solid var(--border)' }}>
                    <strong>{productTotals.stock}</strong>
                  </td>
                  <td style={{ borderBottom: '2px solid var(--border)', color: 'var(--muted)' }}>
                    —
                  </td>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const unitPurchase = Number(p.purchase_price_dzd || 0);
                  const unitMargin = Number(p.price_dzd || 0) - unitPurchase;
                  const isActive = p.is_active !== false && p.is_active !== 0;
                  return (
                    <tr key={p.id} style={{ opacity: isActive ? 1 : 0.62 }}>
                      <td><code>{p.sku}</code></td>
                      <td>
                        <strong>{p.name_fr}</strong>
                        <small style={{ color: 'var(--muted)', display: 'block', fontSize: '0.75rem' }}>
                          {p.brand} · {p.audience || 'woman'}
                        </small>
                        {!isActive && (
                          <span
                            className="status-badge status-cancelled"
                            style={{ marginTop: 4, display: 'inline-block', fontSize: '0.72rem', padding: '2px 8px' }}
                          >
                            Masqué
                          </span>
                        )}
                      </td>
                      <td>
                        {(() => {
                          const cat = categories.find((c) => c.id === p.category_id);
                          if (cat?.parent_name_fr) {
                            return (
                              <>
                                <small style={{ color: 'var(--muted)', display: 'block', fontSize: '0.74rem' }}>
                                  {cat.parent_name_fr}
                                </small>
                                {p.category_name_fr}
                              </>
                            );
                          }
                          return p.category_name_fr;
                        })()}
                      </td>
                      <td>{formatDzd(unitPurchase, lang)}</td>
                      <td><strong>{formatDzd(p.price_dzd, lang)}</strong></td>
                      <td>
                        <strong style={{ color: unitMargin >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                          {unitMargin >= 0 ? '+' : ''}
                          {formatDzd(unitMargin, lang)}
                        </strong>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleQuickStock(p, -1)}>-</button>
                          <strong>{p.stock}</strong>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleQuickStock(p, 1)}>+</button>
                        </div>
                      </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={!isActive ? { color: 'var(--cedar)', borderColor: 'var(--cedar)' } : undefined}
                          onClick={() => handleToggleProductVisibility(p)}
                          title={isActive ? 'Masquer ce produit de la boutique' : 'Afficher ce produit en boutique'}
                        >
                          {isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                          {isActive ? 'Masquer' : 'Afficher'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => startEditProduct(p)}
                        >
                          <Pencil size={14} /> Modifier
                        </button>
                        {pendingDeleteProductId === p.id ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{ background: 'var(--danger)', color: '#fff' }}
                              onClick={() => handleRemoveProduct(p)}
                            >
                              Confirmer
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setPendingDeleteProductId(null)}
                            >
                              Annuler
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ color: 'var(--danger)', borderColor: '#f3c5c1' }}
                            onClick={() => setPendingDeleteProductId(p.id)}
                          >
                            <Trash2 size={14} /> Supprimer
                          </button>
                        )}
                      </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'wilayas' && (
        <div className="panel" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 className="serif" style={{ fontSize: '1.45rem', color: 'var(--cedar)' }}>
                Tarifs & Délais de Livraison (58 Wilayas)
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>
                Modifiez les frais domicile, Stop-Desk, délais ou activez/désactivez une wilaya.
              </p>
            </div>
            <div className="search-box" style={{ maxWidth: 300 }}>
              <Search size={16} color="var(--muted)" />
              <input
                type="text"
                placeholder="Rechercher code ou wilaya..."
                value={wilayaSearch}
                onChange={(e) => setWilayaSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Wilaya (FR / AR)</th>
                  <th>Domicile (DA)</th>
                  <th>Stop-Desk (DA)</th>
                  <th>Délai</th>
                  <th>Statut</th>
                  <th style={{ textAlign: 'end' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {wilayas
                  .filter((w) => {
                    const q = wilayaSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      String(w.code).toLowerCase().includes(q) ||
                      String(w.name_fr || '').toLowerCase().includes(q) ||
                      String(w.name_ar || '').toLowerCase().includes(q)
                    );
                  })
                  .map((w) => {
                    const active = w.is_active !== false && w.is_active !== 0;
                    return (
                      <tr key={w.code} style={{ opacity: active ? 1 : 0.65 }}>
                        <td><strong>{w.code}</strong></td>
                        <td>{w.name_fr} — {w.name_ar}</td>
                        <td>{formatDzd(w.home_fee_dzd, lang)}</td>
                        <td>{formatDzd(w.stopdesk_fee_dzd, lang)}</td>
                        <td>{w.estimated_days}</td>
                        <td>
                          <span
                            className={`status-badge ${active ? 'status-delivered' : 'status-cancelled'}`}
                          >
                            {active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'end' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => startEditWilaya(w)}
                          >
                            <Pencil size={14} /> Modifier
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'admins' && (
        <div style={{ display: 'grid', gap: 22 }}>
          <div className={`admin-callout ${isPrimaryAdmin ? 'primary' : ''}`}>
            {isPrimaryAdmin ? (
              <Crown size={18} style={{ flexShrink: 0, marginTop: 2, color: '#8c6222' }} />
            ) : (
              <Lock size={18} style={{ flexShrink: 0, marginTop: 2, color: 'var(--cedar)' }} />
            )}
            <div>
              {isPrimaryAdmin ? (
                <>
                  <strong>Privilèges d’Administrateur Principal (Fondateur)</strong>
                  <p style={{ color: 'var(--muted)', marginTop: 2 }}>
                    Vous êtes le premier administrateur de BON PRIX. Vous seul pouvez créer de
                    nouveaux administrateurs, promouvoir un compte client existant ou révoquer les
                    accès des administrateurs secondaires.
                  </p>
                </>
              ) : (
                <>
                  <strong>Gestion de l’équipe réservée à l’Administrateur Principal</strong>
                  <p style={{ color: 'var(--muted)', marginTop: 2 }}>
                    Votre compte administrateur permet de gérer les commandes, les produits et les
                    tarifs. Seul l’Administrateur Principal peut ajouter ou révoquer d’autres
                    administrateurs.
                  </p>
                </>
              )}
            </div>
          </div>

          {isPrimaryAdmin && (
            <div className="panel">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <h3 className="serif" style={{ fontSize: '1.5rem', color: 'var(--cedar)' }}>
                  Ajouter un Administrateur
                </h3>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${adminActionMode === 'create' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => {
                      setAdminActionMode('create');
                      setAdminError('');
                    }}
                  >
                    <UserPlus size={14} /> Nouveau compte
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${adminActionMode === 'promote' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => {
                      setAdminActionMode('promote');
                      setAdminError('');
                    }}
                  >
                    <UserCheck size={14} /> Promouvoir un client
                  </button>
                </div>
              </div>

              {adminError && (
                <div
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: '#fee2e2',
                    color: '#991b1b',
                    marginBottom: 14,
                    fontSize: '0.88rem',
                  }}
                >
                  {adminError}
                </div>
              )}

              {adminActionMode === 'create' ? (
                <form onSubmit={handleCreateAdmin}>
                  <div className="form-grid">
                    <div className="field">
                      <label>Nom complet *</label>
                      <input
                        className="text-input"
                        required
                        minLength={2}
                        placeholder="Ex: Karim Bensalem"
                        value={newAdminForm.fullName}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, fullName: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Téléphone (05 / 06 / 07) *</label>
                      <input
                        className="text-input"
                        required
                        placeholder="0550123456"
                        value={newAdminForm.phone}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, phone: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Email *</label>
                      <input
                        type="email"
                        className="text-input"
                        required
                        placeholder="equipe@bonprix.dz"
                        value={newAdminForm.email}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, email: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Wilaya</label>
                      <select
                        className="select-input"
                        value={newAdminForm.wilayaCode}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, wilayaCode: e.target.value })
                        }
                      >
                        {wilayas.map((w) => (
                          <option key={w.code} value={w.code}>
                            {w.code} - {w.name_fr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field full">
                      <label>Mot de passe temporaire (min. 8 caractères) *</label>
                      <div className="admin-password-wrap">
                        <input
                          type={showNewAdminPwd ? 'text' : 'password'}
                          className="text-input"
                          required
                          minLength={8}
                          value={newAdminForm.password}
                          onChange={(e) =>
                            setNewAdminForm({ ...newAdminForm, password: e.target.value })
                          }
                        />
                        <button
                          type="button"
                          className="admin-password-toggle"
                          onClick={() => setShowNewAdminPwd((v) => !v)}
                          aria-label={showNewAdminPwd ? 'Masquer' : 'Afficher'}
                        >
                          {showNewAdminPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={adminSubmitting}
                    style={{ marginTop: 14 }}
                  >
                    <UserPlus size={14} />
                    {adminSubmitting ? 'Création...' : 'Créer cet administrateur'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handlePromoteAdmin} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <div className="field" style={{ flex: 1, minWidth: 240 }}>
                    <label>Email du compte client existant *</label>
                    <input
                      type="email"
                      className="text-input"
                      required
                      placeholder="client@example.dz"
                      value={promoteEmail}
                      onChange={(e) => setPromoteEmail(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={adminSubmitting}>
                    <UserCheck size={14} />
                    {adminSubmitting ? 'Promotion...' : 'Promouvoir en administrateur'}
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="panel table-wrap">
            <h3 className="serif" style={{ fontSize: '1.4rem', color: 'var(--cedar)', marginBottom: 14 }}>
              Équipe d’Administration ({admins.length})
            </h3>
            <table>
              <thead>
                <tr>
                  <th>Administrateur</th>
                  <th>Téléphone</th>
                  <th>Niveau de privilège</th>
                  <th>Créé par</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((a) => {
                  const isSelfRow = Number(a.id) === Number(user.id);
                  return (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.full_name}</strong>
                        {isSelfRow && (
                          <small style={{ color: 'var(--cedar)', fontWeight: 600 }}> (Vous)</small>
                        )}
                        <br />
                        <small style={{ color: 'var(--muted)' }}>{a.email}</small>
                        {(a.wilaya_code || a.commune) && (
                          <>
                            <br />
                            <small style={{ color: 'var(--muted)', fontSize: '0.76rem' }}>
                              {[a.wilaya_code ? `Wilaya ${a.wilaya_code}` : '', a.commune || '']
                                .filter(Boolean)
                                .join(' · ')}
                            </small>
                          </>
                        )}
                      </td>
                      <td className="tabular-nums">{a.phone || '—'}</td>
                      <td>
                        <span
                          className={`admin-role-badge ${a.is_primary_admin ? 'primary' : 'secondary'}`}
                        >
                          {a.is_primary_admin ? <Crown size={13} /> : <Shield size={13} />}
                          {a.is_primary_admin ? 'Admin Principal' : 'Admin Secondaire'}
                        </span>
                      </td>
                      <td>{a.is_primary_admin ? 'Fondateur' : a.created_by_name || 'Admin Principal'}</td>
                      <td className="tabular-nums">
                        {a.created_at
                          ? new Date(a.created_at).toLocaleDateString('fr-DZ')
                          : '—'}
                      </td>
                      <td>
                        {isSelfRow ? (
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => openEditAdminModal(a)}
                            >
                              <Pencil size={14} /> Modifier
                            </button>
                            {isPrimaryAdmin && (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => openPasswordModal(a)}
                              >
                                <KeyRound size={14} /> Mot de passe
                              </button>
                            )}
                          </div>
                        ) : !isPrimaryAdmin || a.is_primary_admin ? (
                          <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                            Compte protégé
                          </span>
                        ) : pendingAdminAction?.id === a.id ? (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-sm"
                              style={{
                                background:
                                  pendingAdminAction.type === 'delete'
                                    ? 'var(--danger)'
                                    : 'var(--terracotta)',
                                color: '#fff',
                              }}
                              onClick={() => handleConfirmAdminAction(pendingAdminAction)}
                            >
                              {pendingAdminAction.type === 'delete'
                                ? 'Confirmer suppression'
                                : 'Confirmer révocation'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setPendingAdminAction(null)}
                            >
                              Annuler
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => openEditAdminModal(a)}
                            >
                              <Pencil size={14} /> Modifier
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => openPasswordModal(a)}
                            >
                              <KeyRound size={14} /> Mot de passe
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setPendingAdminAction({ id: a.id, type: 'revoke' })}
                            >
                              <UserMinus size={14} /> Révoquer
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ color: 'var(--danger)', borderColor: '#f3c5c1' }}
                              onClick={() => setPendingAdminAction({ id: a.id, type: 'delete' })}
                            >
                              <Trash2 size={14} /> Supprimer
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingProd && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20, 20, 18, 0.5)',
            zIndex: 70,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setEditingProd(null)}
        >
          <div
            className="panel"
            style={{ width: 'min(760px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 className="serif" style={{ fontSize: '1.65rem', color: 'var(--cedar)' }}>
                Modifier le produit
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditingProd(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} style={{ display: 'grid', gap: 14 }}>
              <div className="form-grid">
                <div className="field">
                  <label>Univers</label>
                  <select
                    className="select-input"
                    value={editingProd.audience || 'woman'}
                    onChange={(e) => setEditingProd({ ...editingProd, audience: e.target.value })}
                  >
                    <option value="woman">Femme</option>
                    <option value="man">Homme</option>
                    <option value="kids-babys">Enfants & Bébés</option>
                    <option value="unisex">Unisexe (Femme & Homme)</option>
                  </select>
                </div>
                <div className="field">
                  <label>Catégorie</label>
                  <select
                    className="select-input"
                    value={editingProd.categoryId}
                    onChange={(e) => setEditingProd({ ...editingProd, categoryId: Number(e.target.value) })}
                  >
                    {orderedCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.parent_id ? `↳ ${c.name_fr}` : c.name_fr}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Marque</label>
                  <input
                    className="text-input"
                    list="admin-brands-list"
                    value={editingProd.brand}
                    onChange={(e) => setEditingProd({ ...editingProd, brand: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>SKU</label>
                  <input
                    className="text-input"
                    value={editingProd.sku}
                    onChange={(e) => setEditingProd({ ...editingProd, sku: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Contenance / Volume</label>
                  <input
                    className="text-input"
                    value={editingProd.volumeLabel}
                    onChange={(e) => setEditingProd({ ...editingProd, volumeLabel: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Nom (FR) *</label>
                  <input
                    className="text-input"
                    required
                    value={editingProd.nameFr}
                    onChange={(e) => setEditingProd({ ...editingProd, nameFr: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Nom (AR)</label>
                  <input
                    className="text-input"
                    dir="rtl"
                    value={editingProd.nameAr}
                    onChange={(e) => setEditingProd({ ...editingProd, nameAr: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Nom (EN)</label>
                  <input
                    className="text-input"
                    value={editingProd.nameEn}
                    onChange={(e) => setEditingProd({ ...editingProd, nameEn: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Sous-titre (FR)</label>
                  <input
                    className="text-input"
                    value={editingProd.subtitleFr}
                    onChange={(e) => setEditingProd({ ...editingProd, subtitleFr: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Prix d’achat / Gros (DA) *</label>
                  <input
                    type="number"
                    min={0}
                    className="text-input"
                    required
                    value={editingProd.purchasePriceDzd}
                    onChange={(e) =>
                      setEditingProd({ ...editingProd, purchasePriceDzd: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="field">
                  <label>Prix de vente (DA) *</label>
                  <input
                    type="number"
                    min={0}
                    className="text-input"
                    required
                    value={editingProd.priceDzd}
                    onChange={(e) => setEditingProd({ ...editingProd, priceDzd: Number(e.target.value) })}
                  />
                  <small
                    style={{
                      color:
                        Number(editingProd.priceDzd || 0) -
                          Number(editingProd.purchasePriceDzd || 0) >=
                        0
                          ? 'var(--success)'
                          : 'var(--danger)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                    }}
                  >
                    Marge :{' '}
                    {Number(editingProd.priceDzd || 0) -
                      Number(editingProd.purchasePriceDzd || 0) >=
                    0
                      ? '+'
                      : ''}
                    {formatDzd(
                      Number(editingProd.priceDzd || 0) -
                        Number(editingProd.purchasePriceDzd || 0),
                      lang
                    )}
                  </small>
                </div>
                <div className="field">
                  <label>Ancien prix barré (DA, optionnel)</label>
                  <input
                    type="number"
                    className="text-input"
                    value={editingProd.compareAtDzd}
                    onChange={(e) => setEditingProd({ ...editingProd, compareAtDzd: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Stock *</label>
                  <input
                    type="number"
                    className="text-input"
                    required
                    value={editingProd.stock}
                    onChange={(e) => setEditingProd({ ...editingProd, stock: Number(e.target.value) })}
                  />
                </div>
                <div className="field">
                  <label>Type de peau / usage</label>
                  <input
                    className="text-input"
                    value={editingProd.skinType}
                    onChange={(e) => setEditingProd({ ...editingProd, skinType: e.target.value })}
                  />
                </div>
                <div className="field full">
                  <label>Image</label>
                  <select
                    className="select-input"
                    value={editingProd.imageUrl}
                    onChange={(e) => setEditingProd({ ...editingProd, imageUrl: e.target.value })}
                  >
                    <option value="/images/skincare-serum.jpg">Sérum / Soin Visage</option>
                    <option value="/images/makeup-collection.jpg">Maquillage</option>
                    <option value="/images/perfume-elixir.jpg">Parfum & Déodorant</option>
                    <option value="/images/epilation-shaving.jpg">Épilation & Rasage</option>
                    <option value="/images/hair-oil.jpg">Soin Capillaire</option>
                    <option value="/images/hammam-ritual.jpg">Mains, Pieds & Corps</option>
                    <option value="/images/universe-kids-babys.jpg">Enfants & Bébés / Lingettes</option>
                    <option value="/images/universe-man.jpg">Gamme Homme</option>
                    <option value="/images/universe-woman.jpg">Gamme Femme</option>
                    <option value="/images/gift-coffret.jpg">Coffret</option>
                  </select>
                </div>
                <div className="field full">
                  <label>Ingrédients</label>
                  <input
                    className="text-input"
                    value={editingProd.ingredients}
                    onChange={(e) => setEditingProd({ ...editingProd, ingredients: e.target.value })}
                  />
                </div>
                <div className="field full">
                  <label>Description (FR)</label>
                  <textarea
                    className="text-input"
                    rows={2}
                    value={editingProd.descriptionFr}
                    onChange={(e) => setEditingProd({ ...editingProd, descriptionFr: e.target.value })}
                  />
                </div>
                <div className="field full">
                  <label>Description (AR)</label>
                  <textarea
                    className="text-input"
                    dir="rtl"
                    rows={2}
                    value={editingProd.descriptionAr}
                    onChange={(e) => setEditingProd({ ...editingProd, descriptionAr: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={editingProd.isActive}
                    onChange={(e) => setEditingProd({ ...editingProd, isActive: e.target.checked })}
                  />
                  Actif en boutique
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={editingProd.isFeatured}
                    onChange={(e) => setEditingProd({ ...editingProd, isFeatured: e.target.checked })}
                  />
                  Mis en avant
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={editingProd.isBestseller}
                    onChange={(e) => setEditingProd({ ...editingProd, isBestseller: e.target.checked })}
                  />
                  Best-seller
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingProd(null)}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20, 20, 18, 0.5)',
            zIndex: 75,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="panel"
            style={{ width: 'min(640px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div>
                <span className="badge-count" style={{ background: 'var(--bg-soft)', color: 'var(--cedar)', marginBottom: 6, display: 'inline-block' }}>
                  {selectedOrder.order_number}
                </span>
                <h2 className="serif" style={{ fontSize: '1.6rem', color: 'var(--cedar)' }}>
                  Détail de la commande
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelectedOrder(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: 16 }}>
              <div
                style={{
                  background: 'var(--bg-soft)',
                  padding: 14,
                  borderRadius: 10,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12,
                  fontSize: '0.9rem',
                }}
              >
                <div>
                  <span style={{ color: 'var(--muted)', display: 'block', fontSize: '0.78rem' }}>Client</span>
                  <strong>{selectedOrder.customer_name}</strong>
                  <br />
                  <span style={{ color: 'var(--muted)' }}>{selectedOrder.customer_phone}</span>
                  {selectedOrder.customer_email && (
                    <>
                      <br />
                      <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{selectedOrder.customer_email}</span>
                    </>
                  )}
                </div>
                <div>
                  <span style={{ color: 'var(--muted)', display: 'block', fontSize: '0.78rem' }}>Livraison</span>
                  <strong>{selectedOrder.wilaya_code} {selectedOrder.wilaya_name_fr}</strong>
                  <br />
                  <span style={{ color: 'var(--muted)' }}>{selectedOrder.commune} — {selectedOrder.address}</span>
                  <br />
                  <span style={{ color: 'var(--terracotta)', fontSize: '0.82rem', fontWeight: 600 }}>
                    {selectedOrder.delivery_type === 'stopdesk' ? 'Point Relais (Stop-Desk)' : 'Domicile'}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="serif" style={{ fontSize: '1.2rem', marginBottom: 10, color: 'var(--cedar)' }}>
                  Produits vendus ({Array.isArray(selectedOrder.items) ? selectedOrder.items.length : 0})
                </h3>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Produit</th>
                        <th>Quantité</th>
                        <th>Prix unitaire</th>
                        <th style={{ textAlign: 'end' }}>Total ligne</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.isArray(selectedOrder.items) && selectedOrder.items.length > 0 ? (
                        selectedOrder.items.map((item, idx) => (
                          <tr key={item.id || idx}>
                            <td>
                              <strong>{item.product_name}</strong>
                              {item.shade && (
                                <small style={{ display: 'block', color: 'var(--muted)' }}>
                                  Teinte : {item.shade}
                                </small>
                              )}
                            </td>
                            <td><strong>× {item.quantity}</strong></td>
                            <td>{formatDzd(item.unit_price_dzd, lang)}</td>
                            <td style={{ textAlign: 'end' }}>
                              <strong>
                                {formatDzd(
                                  item.line_total_dzd ?? Number(item.unit_price_dzd || 0) * Number(item.quantity || 0),
                                  lang
                                )}
                              </strong>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', color: 'var(--muted)', padding: 16 }}>
                            Aucun article enregistré pour cette commande.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: 14,
                  display: 'grid',
                  gap: 8,
                  fontSize: '0.92rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Sous-total produits</span>
                  <span>{formatDzd(selectedOrder.subtotal_dzd, lang)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Frais de livraison ({selectedOrder.wilaya_name_fr})</span>
                  <span>{formatDzd(selectedOrder.shipping_fee_dzd, lang)}</span>
                </div>
                {Number(selectedOrder.discount_dzd || 0) > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                    <span>Remise {selectedOrder.promo_code ? `(${selectedOrder.promo_code})` : ''}</span>
                    <span>-{formatDzd(selectedOrder.discount_dzd, lang)}</span>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid var(--border)',
                    paddingTop: 10,
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    color: 'var(--cedar)',
                  }}
                >
                  <span>Total commande</span>
                  <span>{formatDzd(selectedOrder.total_dzd, lang)}</span>
                </div>
                {selectedOrder.status !== 'cancelled' && Array.isArray(selectedOrder.items) && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.9rem',
                      color: 'var(--success)',
                      fontWeight: 600,
                    }}
                  >
                    <span>Marge nette estimée</span>
                    <span>
                      +
                      {formatDzd(
                        selectedOrder.items.reduce(
                          (sum, item) =>
                            sum +
                            (Number(item.unit_price_dzd || 0) - Number(item.unit_purchase_price_dzd || 0)) *
                              Number(item.quantity || 0),
                          0
                        ),
                        lang
                      )}
                    </span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setSelectedOrder(null)}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingWilaya && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20, 20, 18, 0.5)',
            zIndex: 70,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setEditingWilaya(null)}
        >
          <div
            className="panel"
            style={{ width: 'min(520px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h2 className="serif" style={{ fontSize: '1.6rem', color: 'var(--cedar)' }}>
                  Modifier la livraison
                </h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>
                  {editingWilaya.code} — {editingWilaya.nameFr} ({editingWilaya.nameAr})
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditingWilaya(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveWilaya} style={{ display: 'grid', gap: 14 }}>
              <div className="form-grid">
                <div className="field">
                  <label>Frais à domicile (DA) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    className="text-input"
                    value={editingWilaya.homeFeeDzd}
                    onChange={(e) =>
                      setEditingWilaya({ ...editingWilaya, homeFeeDzd: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Frais Stop-Desk (DA) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    className="text-input"
                    value={editingWilaya.stopdeskFeeDzd}
                    onChange={(e) =>
                      setEditingWilaya({ ...editingWilaya, stopdeskFeeDzd: e.target.value })
                    }
                  />
                </div>
                <div className="field full">
                  <label>Délai estimé *</label>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    placeholder="Ex: 24h-48h ou 2-4 jours"
                    className="text-input"
                    value={editingWilaya.estimatedDays}
                    onChange={(e) =>
                      setEditingWilaya({ ...editingWilaya, estimatedDays: e.target.value })
                    }
                  />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={editingWilaya.isActive}
                  onChange={(e) =>
                    setEditingWilaya({ ...editingWilaya, isActive: e.target.checked })
                  }
                />
                Wilaya active pour les commandes
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setEditingWilaya(null)}
                >
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={wilayaSaving}>
                  {wilayaSaving ? 'Enregistrement...' : 'Enregistrer les tarifs'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {passwordModalTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20, 20, 18, 0.5)',
            zIndex: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setPasswordModalTarget(null)}
        >
          <div
            className="panel"
            style={{ width: 'min(480px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h2 className="serif" style={{ fontSize: '1.55rem', color: 'var(--cedar)' }}>
                  {passwordModalTarget.isSelf
                    ? 'Changer mon mot de passe'
                    : 'Modifier le mot de passe'}
                </h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>
                  {passwordModalTarget.full_name} ({passwordModalTarget.email})
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setPasswordModalTarget(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            {passwordError && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: '#fee2e2',
                  color: '#991b1b',
                  marginBottom: 14,
                  fontSize: '0.88rem',
                }}
              >
                {passwordError}
              </div>
            )}

            <form onSubmit={handleSubmitPasswordChange} style={{ display: 'grid', gap: 14 }}>
              {passwordModalTarget.isSelf && (
                <div className="field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <label style={{ marginBottom: 0 }}>Mot de passe actuel *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setPasswordModalTarget(null);
                        setForgotModalOpen(true);
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        color: 'var(--cedar)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textDecoration: 'underline',
                      }}
                    >
                      Mot de passe oublié ? (Par email)
                    </button>
                  </div>
                  <div className="admin-password-wrap">
                    <input
                      type={showCurrentPwd ? 'text' : 'password'}
                      className="text-input"
                      required
                      autoComplete="current-password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="admin-password-toggle"
                      onClick={() => setShowCurrentPwd((v) => !v)}
                      aria-label={showCurrentPwd ? 'Masquer' : 'Afficher'}
                    >
                      {showCurrentPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              <div className="field">
                <label>Nouveau mot de passe (min. 8 caractères) *</label>
                <div className="admin-password-wrap">
                  <input
                    type={showNewModalPwd ? 'text' : 'password'}
                    className="text-input"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="admin-password-toggle"
                    onClick={() => setShowNewModalPwd((v) => !v)}
                    aria-label={showNewModalPwd ? 'Masquer' : 'Afficher'}
                  >
                    {showNewModalPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="field">
                <label>Confirmer le nouveau mot de passe *</label>
                <input
                  type={showNewModalPwd ? 'text' : 'password'}
                  className="text-input"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setPasswordModalTarget(null)}
                >
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={passwordSaving}>
                  <KeyRound size={14} />
                  {passwordSaving ? 'Enregistrement...' : 'Mettre à jour le mot de passe'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {editAdminTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(20, 20, 18, 0.5)',
            zIndex: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setEditAdminTarget(null)}
        >
          <div
            className="panel"
            style={{ width: 'min(560px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h2 className="serif" style={{ fontSize: '1.55rem', color: 'var(--cedar)' }}>
                  {editAdminTarget.isSelf
                    ? 'Modifier mes informations'
                    : 'Modifier l’administrateur'}
                </h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>
                  {editAdminTarget.originalEmail}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditAdminTarget(null)}
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            {editAdminError && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: '#fee2e2',
                  color: '#991b1b',
                  marginBottom: 14,
                  fontSize: '0.88rem',
                }}
              >
                {editAdminError}
              </div>
            )}

            <form onSubmit={handleSubmitEditAdmin} style={{ display: 'grid', gap: 14 }}>
              <div className="form-grid">
                <div className="field">
                  <label>Nom complet *</label>
                  <input
                    className="text-input"
                    required
                    minLength={2}
                    maxLength={120}
                    value={editAdminForm.fullName}
                    onChange={(e) =>
                      setEditAdminForm({ ...editAdminForm, fullName: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Email *</label>
                  <input
                    type="email"
                    className="text-input"
                    required
                    maxLength={160}
                    value={editAdminForm.email}
                    onChange={(e) =>
                      setEditAdminForm({ ...editAdminForm, email: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Téléphone (05 / 06 / 07)</label>
                  <input
                    className="text-input"
                    placeholder="0550123456"
                    value={editAdminForm.phone}
                    onChange={(e) =>
                      setEditAdminForm({ ...editAdminForm, phone: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Wilaya</label>
                  <select
                    className="select-input"
                    value={editAdminForm.wilayaCode}
                    onChange={(e) =>
                      setEditAdminForm({ ...editAdminForm, wilayaCode: e.target.value })
                    }
                  >
                    <option value="">Non spécifiée</option>
                    {wilayas.map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.code} - {w.name_fr}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Commune / Daïra</label>
                  <input
                    className="text-input"
                    maxLength={120}
                    placeholder="Ex: Hydra, Bab Ezzouar..."
                    value={editAdminForm.commune}
                    onChange={(e) =>
                      setEditAdminForm({ ...editAdminForm, commune: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label>Adresse</label>
                  <input
                    className="text-input"
                    maxLength={255}
                    placeholder="Rue, résidence..."
                    value={editAdminForm.address}
                    onChange={(e) =>
                      setEditAdminForm({ ...editAdminForm, address: e.target.value })
                    }
                  />
                </div>
              </div>

              {editAdminTarget.isSelf && (
                <p style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                  Les notifications de nouvelles commandes et votre prochaine connexion utiliseront cette adresse email.
                </p>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setEditAdminTarget(null)}
                >
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={editAdminSaving}>
                  <Pencil size={14} />
                  {editAdminSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <SuperAdminForgotPasswordModal
        open={forgotModalOpen}
        defaultEmail={user?.email || ''}
        onClose={() => setForgotModalOpen(false)}
        onSuccess={(res) => {
          if (res?.token && res?.user) {
            setAuthSession(res.token, res.user);
            notify(res.message || 'Mot de passe réinitialisé avec succès !');
          }
        }}
      />
    </main>
  );
}
