// ============================================================
// ZAVERA - API Helper
// Backend dan frontend dijalankan dari satu server (port 3000)
// Jadi semua request pakai path relative, tidak perlu full URL
// ============================================================

const API_BASE = '/api';

const api = {

  getProducts: async (category = 'all') => {
    const params = category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    const res = await fetch(`${API_BASE}/products${params}`);
    return res.json();
  },

  getProduct: async (id) => {
    const res = await fetch(`${API_BASE}/products/${id}`);
    return res.json();
  },

  searchProducts: async (query) => {
    const res = await fetch(`${API_BASE}/products?search=${encodeURIComponent(query)}`);
    return res.json();
  },

  // Admin
  getProductsAdmin: async () => {
    const res = await fetch(`${API_BASE}/products/admin/all`);
    return res.json();
  },

  createProduct: async (formData) => {
    const res = await fetch(`${API_BASE}/products`, { method: 'POST', body: formData });
    return res.json();
  },

  updateProduct: async (id, formData) => {
    const res = await fetch(`${API_BASE}/products/${id}`, { method: 'PUT', body: formData });
    return res.json();
  },

  deleteProduct: async (id) => {
    const res = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
    return res.json();
  },

  adminLogin: async (password) => {
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    return res.json();
  },

  adminLogout: async () => {
    const res = await fetch(`${API_BASE}/admin/logout`, { method: 'POST' });
    return res.json();
  },

  checkAdmin: async () => {
    const res = await fetch(`${API_BASE}/admin/check`);
    return res.json();
  }
};
