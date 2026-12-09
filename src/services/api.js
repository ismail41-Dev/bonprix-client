const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('yb_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Erreur serveur (${res.status})`);
  }
  return data;
}

export const api = {
  getCategories(audience) {
    const qs =
      audience && audience !== 'all'
        ? `?audience=${encodeURIComponent(audience)}`
        : '';
    return request(`/products/categories${qs}`);
  },

  getBrands(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        qs.set(key, String(value));
      }
    });
    const query = qs.toString();
    return request(`/products/brands${query ? `?${query}` : ''}`);
  },

  getProducts(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        qs.set(key, String(value));
      }
    });
    const query = qs.toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },

  getProduct(slug) {
    return request(`/products/${encodeURIComponent(slug)}`);
  },

  addReview(slug, payload) {
    return request(`/products/${encodeURIComponent(slug)}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getWilayas() {
    return request('/wilayas');
  },

  validatePromo(code, subtotalDzd) {
    return request('/promo/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotalDzd }),
    });
  },

  createOrder(payload) {
    return request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  trackOrder(orderNumber, phone) {
    const qs = new URLSearchParams({
      orderNumber: String(orderNumber || '').trim(),
      phone: String(phone || '').trim(),
    });
    return request(`/orders/track?${qs.toString()}`);
  },

  register(payload) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  googleAuth(idToken) {
    return request('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  },

  getFacebookAuthUrl() {
    return request('/auth/facebook/url');
  },

  exchangeFacebookTicket(ticket) {
    return request('/auth/facebook/exchange', {
      method: 'POST',
      body: JSON.stringify({ ticket }),
    });
  },

  me() {
    return request('/auth/me');
  },

  getMyOrders() {
    return request('/orders/my');
  },

  adminBootstrapStatus() {
    return request('/admin/bootstrap-status');
  },

  adminBootstrap(payload) {
    return request('/admin/bootstrap', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminForgotPassword(email) {
    return request('/admin/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  adminResetPassword(payload) {
    return request('/admin/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminListAdmins() {
    return request('/admin/admins');
  },

  adminCreateAdmin(payload) {
    return request('/admin/admins', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminPromoteAdmin(email) {
    return request('/admin/admins/promote', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  adminRevokeAdmin(id) {
    return request(`/admin/admins/${encodeURIComponent(id)}/revoke`, {
      method: 'PATCH',
    });
  },

  adminUpdateProfile(id, payload) {
    return request(`/admin/admins/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  adminChangePassword(id, payload) {
    return request(`/admin/admins/${encodeURIComponent(id)}/password`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  adminDeleteAdmin(id) {
    return request(`/admin/admins/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  adminDashboard() {
    return request('/admin/dashboard');
  },

  adminOrders(status = 'all') {
    const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/admin/orders${qs}`);
  },

  adminUpdateOrderStatus(id, status) {
    return request(`/admin/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  adminProducts() {
    return request('/admin/products');
  },

  adminCreateProduct(payload) {
    return request('/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminUpdateProduct(id, payload) {
    return request(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  adminDeleteProduct(id) {
    return request(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  adminWilayas() {
    return request('/admin/wilayas');
  },

  adminUpdateWilaya(code, payload) {
    return request(`/admin/wilayas/${encodeURIComponent(code)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
