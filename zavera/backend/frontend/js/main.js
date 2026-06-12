// ============================================================
// ZAVERA - Main Frontend JavaScript
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // NAVBAR SCROLL EFFECT
  // ============================================================
  const header = document.getElementById('main-header');

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // ============================================================
  // MOBILE MENU
  // ============================================================
  const hamburger = document.getElementById('hamburger');
  const mobileNav  = document.getElementById('mobile-nav');

  const toggleMobileNav = (open) => {
    const isOpen = open ?? !mobileNav.classList.contains('active');
    mobileNav.classList.toggle('active', isOpen);
    hamburger.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => toggleMobileNav());

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => toggleMobileNav(false));
  });

  // ============================================================
  // SEARCH BAR TOGGLE
  // ============================================================
  const searchToggle = document.getElementById('search-toggle');
  const searchBar    = document.getElementById('search-bar');
  const searchClose  = document.getElementById('search-close');
  const searchInput  = document.getElementById('search-input');

  searchToggle.addEventListener('click', () => {
    searchBar.classList.add('active');
    setTimeout(() => searchInput.focus(), 200);
  });

  searchClose.addEventListener('click', () => {
    searchBar.classList.remove('active');
    searchInput.value = '';
    loadProducts('all');
  });

  // Search on input (debounced)
  let searchTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      const q = searchInput.value.trim();
      if (q.length >= 2) {
        searchProducts(q);
      } else if (q.length === 0) {
        loadProducts('all');
      }
    }, 400);
  });

  // ============================================================
  // SCROLL REVEAL
  // ============================================================
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ============================================================
  // USER BADGE & DROPDOWN
  // ============================================================
  const userBadge         = document.getElementById('user-badge');
  const userDropdown      = document.getElementById('user-dropdown');
  const userInitials      = document.getElementById('user-initials');
  const userDisplayName   = document.getElementById('user-display-name');
  const userDropInitials  = document.getElementById('user-dropdown-initials');
  const userDropFullname  = document.getElementById('user-dropdown-fullname');
  const userDropEmail     = document.getElementById('user-dropdown-email');

  // Helper: ambil inisial dari nama (maks 2 huruf)
  const getInitials = (name) => {
    if (!name) return 'Z';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Load user dari localStorage (data dari sisi login / registrasi)
  const loadUserBadge = () => {
    const stored = localStorage.getItem('zavera_user');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        const name  = user.name  || user.username || 'Pelanggan';
        const email = user.email || '';
        const ini   = getInitials(name);

        userInitials.textContent     = ini;
        userDisplayName.textContent  = name.split(' ')[0]; // Nama pertama saja di badge
        userDropInitials.textContent = ini;
        userDropFullname.textContent = name;
        userDropEmail.textContent    = email || 'zavera.id';
      } catch (_) { /* fallback */ }
    }
    // Jika tidak ada user, tampilkan default "Guest"
  };

  loadUserBadge();

  // Toggle dropdown saat badge diklik
  userBadge.addEventListener('click', (e) => {
    e.stopPropagation();
    const isActive = userBadge.classList.toggle('active');
    // Re-render Lucide icons di dalam dropdown
    if (isActive) lucide.createIcons();
  });

  // Tutup dropdown saat klik di luar
  document.addEventListener('click', (e) => {
    if (!userBadge.contains(e.target)) {
      userBadge.classList.remove('active');
    }
  });

  // Logout
  const menuLogout = document.getElementById('menu-logout');
  if (menuLogout) {
    menuLogout.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('zavera_user');
      userInitials.textContent     = 'Z';
      userDisplayName.textContent  = 'Guest';
      userDropInitials.textContent = 'Z';
      userDropFullname.textContent = 'Zavera Guest';
      userDropEmail.textContent    = 'guest@zavera.id';
      userBadge.classList.remove('active');
      showToast('Anda telah keluar.');
    });
  }

  // Demo: simpan user dummy ke localStorage untuk preview (hapus baris ini di produksi)
  if (!localStorage.getItem('zavera_user')) {
    localStorage.setItem('zavera_user', JSON.stringify({
      name: 'Alfareli',
      email: 'alfareli@zavera.id'
    }));
    loadUserBadge();
  }

  // ============================================================
  // SMOOTH SCROLL
  // ============================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = header.offsetHeight + 20;
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - offset,
          behavior: 'smooth'
        });
      }
    });
  });

  // ============================================================
  // PRODUCT LOADING & RENDERING
  // ============================================================
  const productGrid    = document.getElementById('product-grid');
  const emptyProducts  = document.getElementById('empty-products');
  let currentCategory  = 'all';

  // Format harga IDR
  const formatPrice = (price) =>
    'Rp ' + parseInt(price).toLocaleString('id-ID');

  // Render product cards
  const renderProducts = (products) => {
    productGrid.innerHTML = '';

    if (!products || products.length === 0) {
      emptyProducts.style.display = 'block';
      return;
    }

    emptyProducts.style.display = 'none';

    products.forEach((product, i) => {
      const imgSrc = product.image
        ? `/uploads/${product.image}`
        : 'assets/img/product-1.png';

      const badgeClass = product.badge === 'LIMITED EDITION' || product.badge === 'SALE'
        ? 'badge-burgundy' : 'badge-outline';

      const card = document.createElement('div');
      card.className = 'product-card reveal';
      card.style.transitionDelay = `${i * 0.08}s`;
      card.dataset.id          = product._id;
      card.dataset.name        = product.name;
      card.dataset.price       = product.price;
      card.dataset.tag         = product.category;
      card.dataset.description = product.description;
      card.dataset.image       = imgSrc;

      card.innerHTML = `
        <div class="product-img">
          ${product.badge ? `<span class="badge ${badgeClass}">${product.badge}</span>` : ''}
          <img src="${imgSrc}" alt="${product.name}" loading="lazy">
          <button class="add-to-cart-btn"
            data-id="${product._id}"
            data-name="${product.name}"
            data-price="${product.price}">Add to Cart</button>
        </div>
        <div class="product-info">
          <h3>${product.name}</h3>
          ${product.subtitle ? `<p class="subtitle">${product.subtitle}</p>` : ''}
          <p class="price">${formatPrice(product.price)}</p>
        </div>
      `;

      productGrid.appendChild(card);

      // Observe for reveal animation
      revealObserver.observe(card);
    });

    // Re-attach event listeners
    attachProductEvents();
  };

  // Load products dari API
  const loadProducts = async (category = 'all') => {
    currentCategory = category;

    // Show skeleton
    productGrid.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const sk = document.createElement('div');
      sk.className = 'product-skeleton';
      productGrid.appendChild(sk);
    }

    try {
      const res = await api.getProducts(category);
      renderProducts(res.data);
    } catch (err) {
      // Fallback ke data dummy jika backend tidak ada
      renderProducts(getDummyProducts(category));
    }
  };

  // Search products
  const searchProducts = async (query) => {
    try {
      const url = `/api/products?search=${encodeURIComponent(query)}`;
      const res  = await fetch(url);
      const data = await res.json();
      renderProducts(data.data);
    } catch {
      // Silently fail
    }
  };

  // Dummy products fallback (ketika backend tidak jalan)
  const getDummyProducts = (category) => {
    const all = [
      { _id:'1', name:'Abaya Al-Nour', price:685000, description:'Abaya elegan dengan bordir tangan.', category:'Dresses', badge:'LIMITED EDITION', subtitle:'Bordir Tangan · Navy Gold', image:'' },
      { _id:'2', name:'Abaya Midnight', price:520000, description:'Premium crepe abaya full black.', category:'Dresses', badge:'NEW', subtitle:'Crepe Premium · Full Black', image:'' },
      { _id:'3', name:'Abaya Sage Garden', price:440000, description:'Casual elegant in sage green.', category:'Dresses', badge:'SALE', subtitle:'Warna Sage Elegan · Casual', image:'' },
      { _id:'4', name:'Abaya Zahara Gold', price:795000, description:'Formal abaya with gold accents.', category:'Dresses', badge:'BEST SELLER', subtitle:'Aksen Gold Thread · Formal', image:'' },
    ];
    return category === 'all' ? all : all.filter(p => p.category === category);
  };

  // Initial load
  loadProducts('all');

  // ============================================================
  // FILTER BUTTONS
  // ============================================================
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      loadProducts(filter);
    });
  });

  // ============================================================
  // CART SYSTEM
  // ============================================================
  const cartBtn           = document.getElementById('cart-btn');
  const cartDrawer        = document.getElementById('cart-drawer');
  const closeCart         = document.getElementById('close-cart');
  const cartOverlay       = document.getElementById('cart-overlay');
  const cartItemsEl       = document.getElementById('cart-items-container');
  const cartCountEl       = document.getElementById('cart-count');
  const cartTotalEl       = document.getElementById('cart-total-amount');
  const checkoutBtn       = document.getElementById('checkout-btn');

  let cart = JSON.parse(localStorage.getItem('zavera_cart') || '[]');

  // Save cart ke localStorage
  const saveCart = () => localStorage.setItem('zavera_cart', JSON.stringify(cart));

  // Toggle cart drawer
  const toggleCart = (open) => {
    const isOpen = open ?? !cartDrawer.classList.contains('active');
    cartDrawer.classList.toggle('active', isOpen);
    cartOverlay.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  cartBtn.addEventListener('click', () => toggleCart(true));
  closeCart.addEventListener('click', () => toggleCart(false));
  cartOverlay.addEventListener('click', () => toggleCart(false));

  // Update cart UI
  const updateCartUI = () => {
    const totalCount = cart.reduce((s, i) => s + i.quantity, 0);
    cartCountEl.textContent = totalCount;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<div class="empty-cart-msg">Your cart is empty.</div>';
      cartTotalEl.textContent = 'Rp 0';
      return;
    }

    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image || 'assets/img/product-1.png'}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          ${item.size ? `<p style="font-size:0.7rem;color:var(--text-muted);margin-bottom:0.2rem">Size: ${item.size}</p>` : ''}
          <p class="item-price">${formatPrice(item.price)} × ${item.quantity}</p>
          <button class="remove-item" data-id="${item.id}" data-size="${item.size || ''}">Remove</button>
        </div>
      </div>
    `).join('');

    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    cartTotalEl.textContent = formatPrice(total);

    // Remove buttons
    cartItemsEl.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const id   = btn.dataset.id;
        const size = btn.dataset.size;
        cart = cart.filter(i => !(i.id === id && (i.size || '') === size));
        saveCart();
        updateCartUI();
      });
    });
  };

  // Add item to cart
  const addToCart = (id, name, price, image = '', size = '') => {
    const existing = cart.find(i => i.id === id && (i.size || '') === size);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id, name, price: parseInt(price), image, size, quantity: 1 });
    }
    saveCart();
    updateCartUI();
    showToast(`${name} added to cart`);
  };

  // Attach add-to-cart button events on rendered cards
  const attachProductEvents = () => {
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(btn.dataset.id, btn.dataset.name, btn.dataset.price);
        if (!cartDrawer.classList.contains('active')) toggleCart(true);
      });
    });

    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', () => {
        openModal({
          id:          card.dataset.id,
          name:        card.dataset.name,
          price:       card.dataset.price,
          tag:         card.dataset.tag,
          description: card.dataset.description,
          image:       card.dataset.image
        });
      });
    });
  };

  // Checkout via WhatsApp
  const WA_NUMBER = '6281234567890'; // Ganti dengan nomor WA toko

  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) { showToast('Your cart is empty'); return; }

    const total  = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const items  = cart.map(i => `• ${i.name} (${i.size || 'No size'}) x${i.quantity} = ${formatPrice(i.price * i.quantity)}`).join('\n');
    const message = encodeURIComponent(
      `Halo Zavera! Saya ingin memesan:\n\n${items}\n\nTotal: ${formatPrice(total)}\n\nMohon konfirmasinya. Terima kasih!`
    );
    window.open(`https://wa.me/${WA_NUMBER}?text=${message}`, '_blank');
  });

  // Init cart UI
  updateCartUI();

  // ============================================================
  // PRODUCT MODAL
  // ============================================================
  const modalOverlay   = document.getElementById('product-modal-overlay');
  const closeModalBtn  = document.getElementById('close-modal');
  const modalImage     = document.getElementById('modal-image');
  const modalTitle     = document.getElementById('modal-title');
  const modalTag       = document.getElementById('modal-tag');
  const modalPrice     = document.getElementById('modal-price');
  const modalDesc      = document.getElementById('modal-desc');
  const modalAddBtn    = document.getElementById('modal-add-to-cart');
  const modalBuyBtn    = document.getElementById('modal-buy-now');
  const sizeBtns       = document.querySelectorAll('.size-btn');

  let currentProduct = null;

  const openModal = (data) => {
    currentProduct = data;
    modalImage.src  = data.image || 'assets/img/product-1.png';
    modalImage.alt  = data.name;
    modalTitle.textContent = data.name;
    modalTag.textContent   = data.tag;
    modalPrice.textContent = formatPrice(data.price);
    modalDesc.textContent  = data.description;
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    // Reset size selection
    sizeBtns.forEach(b => b.classList.remove('active'));
    sizeBtns[1]?.classList.add('active');
    lucide.createIcons();
  };

  const closeModal = () => {
    modalOverlay.classList.remove('active');
    if (!cartDrawer.classList.contains('active')) document.body.style.overflow = '';
  };

  closeModalBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });

  sizeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      sizeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const getSelectedSize = () =>
    document.querySelector('.size-btn.active')?.textContent || 'M';

  modalAddBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!currentProduct) return;
    addToCart(currentProduct.id, currentProduct.name, currentProduct.price, currentProduct.image, getSelectedSize());
    closeModal();
    toggleCart(true);
  });

  modalBuyBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!currentProduct) return;
    addToCart(currentProduct.id, currentProduct.name, currentProduct.price, currentProduct.image, getSelectedSize());
    closeModal();
    toggleCart(true);
    setTimeout(() => checkoutBtn.click(), 600);
  });

  // ============================================================
  // NEWSLETTER FORM
  // ============================================================
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = newsletterForm.querySelector('button');
      const input = document.getElementById('newsletter-email');
      btn.textContent = 'Welcome ✓';
      input.value = '';
      showToast('Thank you for subscribing!');
      setTimeout(() => { btn.textContent = 'Join'; }, 3000);
    });
  }

  // ============================================================
  // TOAST NOTIFICATION
  // ============================================================
  const toastEl = document.getElementById('toast');
  let toastTimer;

  const showToast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
  };

  // Reinit Lucide icons after dynamic content
  lucide.createIcons();

});
