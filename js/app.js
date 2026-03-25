document.addEventListener('DOMContentLoaded', () => {
  const cartCountElement = document.getElementById('cart-count');
  const cartTable = document.querySelector('.cart-table');

  function getCart() {
    const cartJson = window.localStorage.getItem('rossyCart');
    if (!cartJson) {
      return [];
    }
    try {
      const parsed = JSON.parse(cartJson);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Could not parse cart data', error);
      return [];
    }
  }

  function saveCart(cart) {
    window.localStorage.setItem('rossyCart', JSON.stringify(cart));
  }

  function updateCartCount() {
    if (!cartCountElement) return;
    const cart = getCart();
    const items = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    cartCountElement.textContent = String(items);
    
    // Badge pulse animation (triggered by CSS class toggle for better perf)
    const badge = cartCountElement;
    badge.classList.add('pulse-badge');
    setTimeout(() => badge.classList.remove('pulse-badge'), 600);
  }

  function addToCart(item) {
    if (!item || !item.id || !item.name || Number.isNaN(Number(item.price))) return;

    const cart = getCart();
    const existing = cart.find((entry) => entry.id === item.id);

    if (existing) {
      existing.quantity = Number(existing.quantity) + Number(item.quantity || 1);
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity || 1),
      });
    }

    saveCart(cart);
    
    // Cart fly-in: animate cart-btn slide-down/up
    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
      cartBtn.style.transform = 'translateY(-10px)';
      cartBtn.style.opacity = '0.8';
      setTimeout(() => {
        cartBtn.style.transform = 'translateY(0)';
        cartBtn.style.opacity = '1';
      }, 200);
    }
    
    updateCartCount();
    renderCart();
  }

  function removeFromCart(itemId) {
    const cart = getCart();
    const filtered = cart.filter((item) => item.id !== itemId);
    saveCart(filtered);
    updateCartCount();
    renderCart();
  }

  function updateQuantity(itemId, change) {
    const cart = getCart();
    const item = cart.find(entry => entry.id === itemId);
    if (item && Number.isFinite(item.quantity)) {
      item.quantity = Math.max(1, Number(item.quantity) + change);
      if (item.quantity <= 0) {
        const filtered = cart.filter(entry => entry.id !== itemId);
        saveCart(filtered);
      } else {
        saveCart(cart);
      }
      updateCartCount();
      renderCart();
    }
  }

  function renderCart() {
    if (!cartTable) return;

    const cart = getCart();

    const existingRows = cartTable.querySelectorAll('.cart-item, .cart-summary, .cart-empty');
    existingRows.forEach(r => {
      r.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      r.style.opacity = '0';
      r.style.transform = 'translateX(-20px)';
      setTimeout(() => r.remove(), 300);
    });

    setTimeout(() => {
      if (cart.length === 0) {
        const emptyRow = document.createElement('div');
        emptyRow.className = 'cart-row cart-empty';
        emptyRow.innerHTML = 'Your cart is <strong>empty</strong>. <a href="shop.html">Start shopping →</a>';
        cartTable.appendChild(emptyRow);
        return;
      }

      let subtotal = 0;
      cart.forEach((entry) => {
        const total = Number(entry.price) * Number(entry.quantity);
        subtotal += total;

        const row = document.createElement('div');
        row.className = 'cart-row cart-item';
        row.dataset.itemId = entry.id;

        const imageDiv = document.createElement('div');
        imageDiv.className = 'cart-item-image';
        imageDiv.setAttribute('data-product-name', entry.name);

        const nameDiv = document.createElement('div');
        nameDiv.className = 'cart-item-name';
        nameDiv.textContent = entry.name;

        const priceDiv = document.createElement('div');
        priceDiv.className = 'cart-item-price';
        priceDiv.textContent = `$${Number(entry.price).toFixed(2)}`;

        const qtyContainer = document.createElement('div');
        qtyContainer.className = 'cart-item-qty';

        const qtyControls = document.createElement('div');
        qtyControls.className = 'qty-controls';

        const decBtn = document.createElement('button');
        decBtn.className = 'qty-btn qty-btn-';
        decBtn.textContent = '−';
        decBtn.addEventListener('click', () => updateQuantity(entry.id, -1));

        const qtyValue = document.createElement('span');
        qtyValue.className = 'qty-value';
        qtyValue.textContent = String(entry.quantity);

        const incBtn = document.createElement('button');
        incBtn.className = 'qty-btn qty-btn+';
        incBtn.textContent = '+';
        incBtn.addEventListener('click', () => updateQuantity(entry.id, +1));

        qtyControls.append(decBtn, qtyValue, incBtn);
        qtyContainer.appendChild(qtyControls);

        const totalDiv = document.createElement('div');
        totalDiv.className = 'cart-item-total';
        totalDiv.textContent = `$${total.toFixed(2)}`;

        const removeBtn = document.createElement('button');
        removeBtn.className = 'cart-remove';
        removeBtn.innerHTML = '✕';
        removeBtn.title = 'Remove item';
        removeBtn.addEventListener('click', () => removeFromCart(entry.id));

        const removeContainer = document.createElement('div');
        removeContainer.appendChild(removeBtn);

        row.append(imageDiv, nameDiv, priceDiv, qtyContainer, totalDiv, removeContainer);
        cartTable.appendChild(row);
      });

      const summaryRow = document.createElement('div');
      summaryRow.className = 'cart-row cart-summary';
      summaryRow.innerHTML = `
        <div></div>
        <div></div>
        <div class="cart-summary-label">Subtotal</div>
        <div class="cart-summary-value">$${subtotal.toFixed(2)}</div>
      `;
      cartTable.appendChild(summaryRow);
    }, 300);
  }

  const addButtons = document.querySelectorAll('[data-add-to-cart]');
  addButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-id');
      const name = button.getAttribute('data-name');
      const price = Number(button.getAttribute('data-price'));
      const quantity = Number(button.getAttribute('data-quantity')) || 1;

      addToCart({ id, name, price, quantity });
    });
  });

  updateCartCount();
  renderCart();

  // Mobile menu toggle
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isOpen);
      siteNav.classList.toggle('mobile-open');
    });

    // Close on link click (mobile)
    siteNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('mobile-open');
      });
    });
  }

  // Expose functions for console/testing
  window.rossyCart = { getCart, saveCart, addToCart, removeFromCart, updateCartCount, renderCart };
});
