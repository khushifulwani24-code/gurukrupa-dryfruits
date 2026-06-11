/**
 * Gurukrupa Dryfruits - State & Dynamic Layout Engine (Global Non-Module Script)
 */

// Define key names for localStorage
const PRODUCTS_KEY = 'gurukrupa_products';
const CART_KEY = 'gurukrupa_cart';
const ORDERS_KEY = 'gurukrupa_orders';

// Initialize Products in localStorage if not present
window.getProducts = function() {
  let products = localStorage.getItem(PRODUCTS_KEY);
  if (!products) {
    // Read from global defaultProducts seeded by products.js
    const seeds = window.defaultProducts || [];
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(seeds));
    return seeds;
  }
  return JSON.parse(products);
};

window.saveProducts = function(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
};

// Get Cart items
window.getCart = function() {
  const cart = localStorage.getItem(CART_KEY);
  return cart ? JSON.parse(cart) : [];
};

// Save Cart items
window.saveCart = function(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.updateCartBadge();
};

// Add item to cart
window.addToCart = function(productId, weight, price, quantity = 1) {
  const cart = window.getCart();
  const products = window.getProducts();
  const product = products.find(p => p.id === productId);
  
  if (!product) return;

  const existingItemIndex = cart.findIndex(
    item => item.id === productId && item.weight === weight
  );

  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += quantity;
  } else {
    cart.push({
      id: productId,
      name: product.name,
      category: product.category,
      image: product.image,
      weight: weight,
      price: price,
      quantity: quantity
    });
  }

  window.saveCart(cart);
  
  // Show toast notification
  window.showToast(`${product.name} (${weight}) added to cart!`);
};

// Update Cart Quantity
window.updateCartQuantity = function(productId, weight, quantity) {
  let cart = window.getCart();
  const itemIndex = cart.findIndex(item => item.id === productId && item.weight === weight);
  
  if (itemIndex > -1) {
    if (quantity <= 0) {
      cart.splice(itemIndex, 1);
    } else {
      cart[itemIndex].quantity = quantity;
    }
    window.saveCart(cart);
  }
};

// Remove from cart
window.removeFromCart = function(productId, weight) {
  let cart = window.getCart();
  cart = cart.filter(item => !(item.id === productId && item.weight === weight));
  window.saveCart(cart);
};

// Clear cart
window.clearCart = function() {
  window.saveCart([]);
};

// Get Cart Item Count
window.getCartCount = function() {
  const cart = window.getCart();
  return cart.reduce((total, item) => total + item.quantity, 0);
};

// Get Cart Total Price
window.getCartTotal = function() {
  const cart = window.getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
};

// Get Orders
window.getOrders = function() {
  const orders = localStorage.getItem(ORDERS_KEY);
  return orders ? JSON.parse(orders) : [];
};

// Save Orders
window.saveOrders = function(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
};

// Create an Order
window.createOrder = function(customerDetails, paymentMethod, transactionId = '') {
  const orders = window.getOrders();
  const cart = window.getCart();
  const total = window.getCartTotal();

  if (cart.length === 0) return null;

  const newOrder = {
    id: 'GK' + Math.floor(100000 + Math.random() * 900000),
    date: new Date().toISOString(),
    items: cart,
    total: total,
    customer: customerDetails,
    paymentMethod: paymentMethod, // 'Razorpay' or 'WhatsApp'
    status: paymentMethod === 'Razorpay' ? 'Paid' : 'Pending',
    transactionId: transactionId
  };

  orders.push(newOrder);
  window.saveOrders(orders);
  
  // Update product stock
  const products = window.getProducts();
  newOrder.items.forEach(orderItem => {
    const prod = products.find(p => p.id === orderItem.id);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - orderItem.quantity);
    }
  });
  window.saveProducts(products);

  return newOrder;
};

// Helper: Toast Notifications
window.showToast = function(message, duration = 3000) {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.style.position = 'fixed';
    toastContainer.style.bottom = '30px';
    toastContainer.style.right = '30px';
    toastContainer.style.zIndex = '9999';
    toastContainer.style.display = 'flex';
    toastContainer.style.flexDirection = 'column';
    toastContainer.style.gap = '10px';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.innerText = message;
  
  toast.style.backgroundColor = 'var(--color-sage)';
  toast.style.color = 'var(--color-white)';
  toast.style.padding = '12px 24px';
  toast.style.borderRadius = 'var(--border-radius-md)';
  toast.style.boxShadow = 'var(--shadow-md)';
  toast.style.fontFamily = 'var(--font-sans)';
  toast.style.fontWeight = '600';
  toast.style.fontSize = '0.9rem';
  toast.style.opacity = '0';
  toast.style.transform = 'translateY(20px)';
  toast.style.transition = 'all var(--transition-normal)';
  
  toastContainer.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  }, 50);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-20px)';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
};

// Update Header Cart Badge
window.updateCartBadge = function() {
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    const count = window.getCartCount();
    badge.innerText = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
};

// Format Currency
window.formatPrice = function(amount) {
  return '₹' + amount.toLocaleString('en-IN');
};

// Get Query Parameter
window.getQueryParam = function(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
};

// Global SVG Icons
window.ICONS = {
  cart: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shopping-cart"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
  phone: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-phone"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  mapPin: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map-pin"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-menu"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  mail: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-mail"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  star: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  check: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check"><polyline points="20 6 9 17 4 12"/></svg>`,
  plus: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plus"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>`,
  minus: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minus"><line x1="5" x2="19" y1="12" y2="12"/></svg>`,
  trash: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>`,
  clock: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clock"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  shield: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-check"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>`,
  truck: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-truck"><path d="M14 18H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v10"/><path d="M14 12h5l3 3v3a2 2 0 0 1-2 2h-1"/><circle cx="7.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="18.5" r="2.5"/></svg>`,
  whatsapp: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-message-square"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
};

// Render Product Card HTML string
window.renderProductCardHtml = function(product) {
  const ratingStars = Array(5).fill(0).map((_, i) => 
    `<span style="color: ${i < Math.floor(product.rating) ? '#F5A623' : '#D1C7BD'}">★</span>`
  ).join('');

  const imageHtml = product.image 
    ? `<img src="${product.image}" alt="${product.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
       <div class="product-image-fallback" style="display:none;">
         <span class="product-fallback-icon">🌰</span>
         <span class="product-fallback-text">${product.category}</span>
       </div>`
    : `<div class="product-image-fallback">
         <span class="product-fallback-icon">🌰</span>
         <span class="product-fallback-text">${product.category}</span>
       </div>`;

  return `
    <div class="product-card" data-id="${product.id}">
      <a href="product.html?id=${product.id}">
        <div class="product-img-wrapper">
          ${imageHtml}
        </div>
      </a>
      <div class="product-info">
        <span class="product-card-cat">${product.category}</span>
        <a href="product.html?id=${product.id}">
          <h3 class="product-card-title">${product.name}</h3>
        </a>
        <div class="product-card-rating">
          <span class="star-rating">${ratingStars}</span>
          <span>(${product.reviewsCount})</span>
        </div>
        <div class="product-price-row">
          <div class="product-price">${window.formatPrice(product.price)} <span>/ 250g</span></div>
          <button class="quick-add-btn" data-id="${product.id}" title="Quick Add to Cart">
            ${window.ICONS.plus}
          </button>
        </div>
      </div>
    </div>
  `;
};

// Injects the shared header and footer dynamically
window.injectSharedLayout = function() {
  const currentPath = window.location.pathname;
  const isPageActive = (filename) => currentPath.endsWith(filename);

  // Inject Header
  const headerContainer = document.getElementById('shared-header');
  if (headerContainer) {
    const headerHtml = `
      <div class="header-wrapper">
        <div class="container header-container">
          <a href="index.html" class="logo-link" style="display: flex; align-items: center; gap: 12px; overflow: visible;">
           <img src="assets/logo.png"
alt="Gurukrupa Dryfruits Logo"
id="header-logo-img"
style="height:70px; width:auto; object-fit:contain; display:block;"
onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="logo-text-wrapper" style="display: flex; flex-direction: column;">
              <span class="logo-title">GURUKRUPA</span>
              <span class="logo-subtitle">Dryfruits</span>
            </div>
          </a>
          
          <nav class="nav-menu">
            <a href="index.html" class="nav-link ${isPageActive('index.html') || currentPath === '/' || currentPath.endsWith('dryfruits/') ? 'active' : ''}">Home</a>
            <a href="shop.html" class="nav-link ${isPageActive('shop.html') ? 'active' : ''}">Shop</a>
            <a href="about.html" class="nav-link ${isPageActive('about.html') ? 'active' : ''}">About Us</a>
            <a href="contact.html" class="nav-link ${isPageActive('contact.html') ? 'active' : ''}">Contact Us</a>
          </nav>
          
          <div class="header-actions">
            <a href="cart.html" class="cart-icon-btn" title="View Cart">
              ${window.ICONS.cart}
              <span class="cart-badge" style="display: none;">0</span>
            </a>
            <a href="admin.html" class="admin-toggle-link" title="Admin Panel">Admin</a>
            <button class="mobile-nav-toggle" id="mobile-nav-toggle-btn">
              ${window.ICONS.menu}
            </button>
          </div>
        </div>
        
        <!-- Mobile Dropdown Menu -->
        <div class="mobile-menu-overlay" id="mobile-menu-drawer">
          <a href="index.html" class="${isPageActive('index.html') || currentPath === '/' ? 'active' : ''}">Home</a>
          <a href="shop.html" class="${isPageActive('shop.html') ? 'active' : ''}">Shop</a>
          <a href="about.html" class="${isPageActive('about.html') ? 'active' : ''}">About Us</a>
          <a href="contact.html" class="${isPageActive('contact.html') ? 'active' : ''}">Contact Us</a>
          <a href="admin.html" class="${isPageActive('admin.html') ? 'active' : ''}">Admin Dashboard</a>
        </div>
      </div>
    `;
    headerContainer.innerHTML = headerHtml;

    // Hook up mobile nav toggle
    const toggleBtn = document.getElementById('mobile-nav-toggle-btn');
    const drawer = document.getElementById('mobile-menu-drawer');
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        drawer.classList.toggle('active');
      });
    }
  }

  // Inject Footer
  const footerContainer = document.getElementById('shared-footer');
  if (footerContainer) {
    const footerHtml = `
      <footer class="footer">
        <div class="container footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="logo-link" style="margin-bottom: 12px; display: flex; align-items: center; gap: 12px;">
              <img src="assets/logo.png" alt="Gurukrupa Dryfruits Logo" id="footer-logo-img" style="height: 60px; width: auto; object-fit: contain;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
              <div class="logo-text-wrapper" style="display: flex; flex-direction: column;">
                <span class="logo-title" style="color: var(--color-terracotta);">GURUKRUPA</span>
                <span class="logo-subtitle" style="color: var(--color-sage);">Dryfruits</span>
              </div>
            </a>
            <p class="footer-desc">Bringing you the premium handpicked dry fruits and nuts since 2004. We stand for premium quality, nutrition, and delightful freshness.</p>
            
          </div>
          
          <div>
            <h4 class="footer-heading">Quick Links</h4>
            <ul class="footer-links">
              <li><a href="index.html">Home</a></li>
              <li><a href="shop.html">Shop Catalog</a></li>
              <li><a href="about.html">Our Story</a></li>
              <li><a href="contact.html">Contact Us</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Categories</h4>
            <ul class="footer-links">
              <li><a href="shop.html?category=Almonds">Premium Almonds</a></li>
              <li><a href="shop.html?category=Cashews">Whole Cashews</a></li>
              <li><a href="shop.html?category=Pistachios">Iranian Pistachios</a></li>
              <li><a href="shop.html?category=Walnuts">Chilean Walnuts</a></li>
            </ul>
          </div>
          
          <div>
            <h4 class="footer-heading">Store Location</h4>
            <ul class="footer-contact">
              <li>
                ${window.ICONS.mapPin}
                <span>
Orders: +91 9860387874<br>
        
Enquiries: +91 8055499044
</span>
              </li>
              <li>
                ${window.ICONS.phone}
                <span>+91 9860387874<br>+91 9890999744</span>
              </li>
              <li>
                ${window.ICONS.clock}
                <span>Open Daily: 9:00 AM - 10:00 PM</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div class="container footer-bottom">
        <div class="footer-copy">&copy; 2026 Gurukrupa Dryfruits.</div>
         <div class="footer-credits"></div>
        </div>
      </footer>
    `;
    footerContainer.innerHTML = footerHtml;
  }

  // Pre-seed catalog & update cart count on load
  window.getProducts();
  window.updateCartBadge();

  // Delegation of Quick Add button clicks
  document.addEventListener('click', (e) => {
    const quickAddBtn = e.target.closest('.quick-add-btn');
    if (quickAddBtn) {
      e.preventDefault();
      e.stopPropagation();
      const productId = quickAddBtn.getAttribute('data-id');
      const products = window.getProducts();
      const product = products.find(p => p.id === productId);
      if (product) {
        // Quick add default variant (the first weight variant)
        const defaultVar = product.variants[0];
        window.addToCart(product.id, defaultVar.weight, defaultVar.price, 1);
      }
    }
  });
};
