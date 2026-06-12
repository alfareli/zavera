// ============================================================
// ZAVERA - Admin Panel JavaScript
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // ELEMENTS
  // ============================================================
  const loginScreen       = document.getElementById('login-screen');
  const adminApp          = document.getElementById('admin-app');
  const loginForm         = document.getElementById('login-form');
  const loginError        = document.getElementById('login-error');
  const loginSubmit       = document.getElementById('login-submit');
  const logoutBtn         = document.getElementById('logout-btn');
  const togglePwBtn       = document.getElementById('toggle-password');
  const pwInput           = document.getElementById('admin-password');

  const productsTbody     = document.getElementById('products-tbody');
  const addProductBtn     = document.getElementById('add-product-btn');

  const productModal      = document.getElementById('product-modal');
  const modalHeadline     = document.getElementById('modal-headline');
  const modalClose        = document.getElementById('modal-close');
  const modalCancel       = document.getElementById('modal-cancel');
  const productForm       = document.getElementById('product-form');
  const formError         = document.getElementById('form-error');
  const formSubmit        = document.getElementById('form-submit');

  const deleteModal       = document.getElementById('delete-modal');
  const deleteConfirm     = document.getElementById('delete-confirm');
  const deleteCancel      = document.getElementById('delete-cancel');
  const deleteClose       = document.getElementById('delete-modal-close');
  const deleteNameEl      = document.getElementById('delete-product-name');

  const imageUploadArea   = document.getElementById('image-upload-area');
  const imagePreview      = document.getElementById('image-preview');
  const uploadPlaceholder = document.getElementById('upload-placeholder');
  const imageInput        = document.getElementById('p-image');
  const toastEl           = document.getElementById('admin-toast');

  let products       = [];
  let deleteTargetId = null;
  let editingId      = null;

  // ============================================================
  // TOAST
  // ============================================================
  let toastTimer;
  const showToast = (msg, type = 'default') => {
    toastEl.textContent  = msg;
    toastEl.style.borderColor = type === 'error'
      ? 'rgba(192,57,43,0.4)'
      : 'rgba(197,160,89,0.2)';
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3500);
  };

  // ============================================================
  // AUTH CHECK ON LOAD
  // ============================================================
  const checkAuth = async () => {
    try {
      const res = await api.checkAdmin();
      if (res.isAdmin) {
        showApp();
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  };

  const showLogin = () => {
    loginScreen.style.display = 'flex';
    adminApp.style.display    = 'none';
  };

  const showApp = () => {
    loginScreen.style.display = 'none';
    adminApp.style.display    = 'grid';
    loadProducts();
  };

  checkAuth();

  // ============================================================
  // LOGIN
  // ============================================================
  togglePwBtn.addEventListener('click', () => {
    const isText = pwInput.type === 'text';
    pwInput.type = isText ? 'password' : 'text';
    togglePwBtn.innerHTML = isText
      ? '<i data-lucide="eye"></i>'
      : '<i data-lucide="eye-off"></i>';
    lucide.createIcons();
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const password = pwInput.value.trim();
    loginError.textContent = '';
    loginSubmit.disabled   = true;
    loginSubmit.querySelector('span').textContent = 'Verifying...';

    try {
      const res = await api.adminLogin(password);
      if (res.success) {
        showApp();
      } else {
        loginError.textContent = res.message || 'Password salah. Coba lagi.';
        pwInput.value = '';
        pwInput.focus();
      }
    } catch {
      loginError.textContent = 'Server tidak dapat dijangkau. Pastikan backend sedang berjalan.';
    } finally {
      loginSubmit.disabled = false;
      loginSubmit.querySelector('span').textContent = 'Enter';
    }
  });

  // ============================================================
  // LOGOUT
  // ============================================================
  logoutBtn.addEventListener('click', async () => {
    try { await api.adminLogout(); } catch { /* ignore */ }
    showLogin();
    showToast('Logged out successfully.');
  });

  // ============================================================
  // LOAD & RENDER PRODUCTS
  // ============================================================
  const loadProducts = async () => {
    productsTbody.innerHTML =
      '<tr><td colspan="6" class="table-loading">Loading products...</td></tr>';

    try {
      const res = await api.getProductsAdmin();
      products = res.data || [];
    } catch {
      // Fallback dummy data ketika backend belum jalan
      products = getDummyProducts();
    }

    renderTable();
    renderStats();
    lucide.createIcons();
  };

  const getDummyProducts = () => [
    { _id:'1', name:'Abaya Al-Nour',    price:685000, category:'Dresses', stock:15, status:'active',       badge:'LIMITED EDITION', subtitle:'Bordir Tangan · Navy Gold',    image:'' },
    { _id:'2', name:'Abaya Midnight',   price:520000, category:'Dresses', stock:30, status:'active',       badge:'NEW',             subtitle:'Crepe Premium · Full Black',    image:'' },
    { _id:'3', name:'Abaya Sage Garden',price:440000, category:'Dresses', stock:0,  status:'out_of_stock', badge:'SALE',            subtitle:'Warna Sage Elegan · Casual',    image:'' },
    { _id:'4', name:'Abaya Zahara Gold',price:795000, category:'Dresses', stock:10, status:'active',       badge:'BEST SELLER',     subtitle:'Aksen Gold Thread · Formal',    image:'' },
  ];

  const renderStats = () => {
    document.getElementById('stat-total').textContent      = products.length;
    document.getElementById('stat-active').textContent     = products.filter(p => p.status === 'active').length;
    document.getElementById('stat-outofstock').textContent = products.filter(p => p.status === 'out_of_stock').length;
  };

  const formatPrice = (price) => 'Rp ' + parseInt(price).toLocaleString('id-ID');

  const statusBadge = (status) => {
    const map = {
      active:       '<span class="status-badge status-active">Active</span>',
      inactive:     '<span class="status-badge status-inactive">Inactive</span>',
      out_of_stock: '<span class="status-badge status-out_of_stock">Out of Stock</span>',
    };
    return map[status] || `<span class="status-badge">${status}</span>`;
  };

  const renderTable = () => {
    if (!products.length) {
      productsTbody.innerHTML =
        '<tr><td colspan="6" class="table-empty">No products yet. Click "Add Product" to get started.</td></tr>';
      return;
    }

    productsTbody.innerHTML = products.map(p => {
      const imgSrc = p.image
        ? `/uploads/${p.image}`
        : 'assets/img/product-1.png';

      return `
        <tr>
          <td>
            <div class="product-cell">
              <img src="${imgSrc}" alt="${p.name}" class="product-thumb"
                onerror="this.src='assets/img/product-1.png'">
              <div>
                <div class="product-cell-name">${p.name}</div>
                <div class="product-cell-sub">${p.subtitle || '—'}</div>
              </div>
            </div>
          </td>
          <td>${p.category}</td>
          <td>${formatPrice(p.price)}</td>
          <td>${p.stock}</td>
          <td>${statusBadge(p.status)}</td>
          <td>
            <div class="action-btns">
              <button class="action-btn edit-btn" data-id="${p._id}" title="Edit">
                <i data-lucide="pencil"></i>
              </button>
              <button class="action-btn danger delete-btn" data-id="${p._id}" data-name="${p.name}" title="Delete">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Attach edit/delete listeners
    productsTbody.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });
    productsTbody.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => openDeleteModal(btn.dataset.id, btn.dataset.name));
    });

    lucide.createIcons();
  };

  // ============================================================
  // ADD / EDIT MODAL
  // ============================================================
  const openAddModal = () => {
    editingId = null;
    modalHeadline.textContent = 'Add Product';
    formSubmit.textContent    = 'Save Product';
    productForm.reset();
    formError.textContent     = '';
    resetImagePreview();
    productModal.style.display = 'flex';
    lucide.createIcons();
  };

  const openEditModal = (id) => {
    const product = products.find(p => p._id === id);
    if (!product) return;

    editingId = id;
    modalHeadline.textContent = 'Edit Product';
    formSubmit.textContent    = 'Update Product';
    formError.textContent     = '';

    // Fill form
    document.getElementById('product-id').value  = product._id;
    document.getElementById('p-name').value       = product.name;
    document.getElementById('p-price').value      = product.price;
    document.getElementById('p-description').value= product.description || '';
    document.getElementById('p-category').value   = product.category;
    document.getElementById('p-badge').value      = product.badge || '';
    document.getElementById('p-stock').value      = product.stock;
    document.getElementById('p-status').value     = product.status;
    document.getElementById('p-subtitle').value   = product.subtitle || '';

    // Show existing image
    if (product.image) {
      imagePreview.src          = `/uploads/${product.image}`;
      imagePreview.style.display = 'block';
      uploadPlaceholder.style.display = 'none';
    } else {
      resetImagePreview();
    }

    productModal.style.display = 'flex';
    lucide.createIcons();
  };

  const closeProductModal = () => {
    productModal.style.display = 'none';
    editingId = null;
  };

  addProductBtn.addEventListener('click', openAddModal);
  modalClose.addEventListener('click', closeProductModal);
  modalCancel.addEventListener('click', closeProductModal);

  productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeProductModal();
  });

  // Image upload preview
  imageUploadArea.addEventListener('click', () => imageInput.click());

  imageInput.addEventListener('change', () => {
    const file = imageInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.src           = e.target.result;
      imagePreview.style.display = 'block';
      uploadPlaceholder.style.display = 'none';
    };
    reader.readAsDataURL(file);
  });

  const resetImagePreview = () => {
    imagePreview.src            = '';
    imagePreview.style.display  = 'none';
    uploadPlaceholder.style.display = 'flex';
    imageInput.value            = '';
  };

  // Form submit (add or update)
  productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.textContent  = '';
    formSubmit.disabled    = true;
    formSubmit.textContent = editingId ? 'Updating...' : 'Saving...';

    // Build FormData
    const formData = new FormData();
    formData.append('name',        document.getElementById('p-name').value.trim());
    formData.append('price',       document.getElementById('p-price').value);
    formData.append('description', document.getElementById('p-description').value.trim());
    formData.append('category',    document.getElementById('p-category').value);
    formData.append('badge',       document.getElementById('p-badge').value);
    formData.append('stock',       document.getElementById('p-stock').value);
    formData.append('status',      document.getElementById('p-status').value);
    formData.append('subtitle',    document.getElementById('p-subtitle').value.trim());

    if (imageInput.files[0]) {
      formData.append('image', imageInput.files[0]);
    }

    try {
      let res;
      if (editingId) {
        res = await api.updateProduct(editingId, formData);
      } else {
        res = await api.createProduct(formData);
      }

      if (res.success) {
        showToast(res.message || 'Product saved!');
        closeProductModal();
        await loadProducts();
      } else {
        formError.textContent = res.message || 'Something went wrong.';
      }
    } catch {
      formError.textContent = 'Server error. Make sure backend is running.';
    } finally {
      formSubmit.disabled    = false;
      formSubmit.textContent = editingId ? 'Update Product' : 'Save Product';
    }
  });

  // ============================================================
  // DELETE MODAL
  // ============================================================
  const openDeleteModal = (id, name) => {
    deleteTargetId            = id;
    deleteNameEl.textContent  = name;
    deleteModal.style.display = 'flex';
  };

  const closeDeleteModal = () => {
    deleteModal.style.display = 'none';
    deleteTargetId            = null;
  };

  deleteClose.addEventListener('click', closeDeleteModal);
  deleteCancel.addEventListener('click', closeDeleteModal);
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });

  deleteConfirm.addEventListener('click', async () => {
    if (!deleteTargetId) return;
    deleteConfirm.disabled    = true;
    deleteConfirm.textContent = 'Deleting...';

    try {
      const res = await api.deleteProduct(deleteTargetId);
      if (res.success) {
        showToast('Product deleted.');
        closeDeleteModal();
        await loadProducts();
      } else {
        showToast(res.message || 'Delete failed.', 'error');
      }
    } catch {
      showToast('Server error. Could not delete product.', 'error');
    } finally {
      deleteConfirm.disabled    = false;
      deleteConfirm.textContent = 'Delete';
    }
  });

});
