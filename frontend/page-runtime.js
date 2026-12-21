const pageScripts = {
  '/': () => import('./app.js'),
  '/index.html': () => import('./app.js'),
  '/stock.html': () => import('./stock.js'),
  '/cart.html': () => import('./cart.js'),
  '/history.html': () => import('./history.js'),
  '/item.html': () => import('./item.js'),
  '/admin-login.html': () => import('./admin-login.js'),
  '/admin.html': () => import('./admin.js'),
};

const adminWhatsAppNumber = '918015098773';

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

async function getJson(url) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.message || 'Database request failed.');
      error.status = response.status;
      throw error;
    }
    return data;
  } finally {
    window.clearTimeout(timeout);
  }
}

function saveAdminOrders(orders) {
  save('munchboxOrderHistory', orders);
  window.dispatchEvent(new Event('munchbox:admin-data-updated'));
}

function saveAdminData(data) {
  save('munchboxPublishedInventory', data.products.filter((product) => product.isActive).map(({ name, category, price, stock, image, ledColor }) => ({ name, category, price, stock, image, ledColor: ledColor || null })));
  save('munchboxAdminState', data.settings);
  save('munchboxStockDeductions', {});
  saveAdminOrders(data.orders);
}

async function syncBeforePage(path) {
  if (path === '/admin.html') {
    const data = await getJson('/api/admin/data');
    saveAdminData(data);
    return;
  }

  const jobs = [getJson('/api/catalog'), getJson('/api/store-settings')];
  if (path === '/cart.html') jobs.push(getJson('/api/profile'));
  if (path === '/history.html') jobs.push(getJson('/api/orders'));
  const [catalog, settings, extra] = await Promise.all(jobs);
  save('munchboxPublishedInventory', catalog.products.map(({ name, category, price, stock, image, ledColor }) => ({ name, category, price, stock, image, ledColor: ledColor || null })));
  save('munchboxAdminState', settings.settings);
  save('munchboxStockDeductions', {});
  if (path === '/cart.html' && extra.profile) {
    let previous = {};
    try { previous = JSON.parse(localStorage.getItem('munchboxDeliveryDetails') || '{}'); } catch {}
    const savedName = Object.prototype.hasOwnProperty.call(previous, 'customerName')
      ? previous.customerName
      : extra.profile.customerName;
    save('munchboxDeliveryDetails', { ...previous, ...extra.profile, customerName: savedName || '' });
  }
  if (path === '/history.html') save('munchboxOrderHistory', extra.orders || []);
}

function orderItemsFromCart() {
  const items = [];
  document.querySelectorAll('.cart-item:not([hidden])').forEach((card) => {
    const name = card.getAttribute('data-product-name') || card.querySelector('h2')?.textContent.trim() || '';
    const quantity = Number.parseInt(card.querySelector('.qty-value')?.textContent || '0', 10) || 0;
    const price = Number.parseInt(card.getAttribute('data-price') || '0', 10) || 0;
    if (name && quantity > 0) items.push({ name, quantity, price });
  });
  return items;
}

function whatsappOrderText(order) {
  const clean = (value) => String(value || '').replace(/[\r\n]/g, ' ').trim();
  const items = Array.isArray(order.items) ? order.items : [];
  const itemLines = items.length === 1
    ? [
        `\u{1F4E6} Item: ${clean(items[0].name)} x ${Number(items[0].quantity) || 0}`,
        `\u{1F4B0} Price: ₹${Number(items[0].price) || 0}`,
      ]
    : items.map((item) => {
        const qty = Number(item.quantity) || 0;
        const unitPrice = Number(item.price) || 0;
        return `\u{1F4E6} Item: ${clean(item.name)} x ${qty} (₹${unitPrice * qty})`;
      });
  const campus = clean(order.campus);
  const block = clean(order.block);
  const floor = clean(order.floor);
  const room = clean(order.roomNumber);
  const area = clean(order.wing);
  const campusUpper = campus.toUpperCase();
  const secRoom = block && room
    ? (room.toUpperCase().startsWith(block.toUpperCase()) ? room : `${block} ${room}`)
    : (room || block);
  const deliveryLines = campusUpper === 'SIMATS'
    ? [
        `\u{1F3EB} Campus: ${campus}`,
        `\u2B06\uFE0F Floor: ${floor}`,
        `\u{1F6AA} Room: ${room}`,
      ]
    : campusUpper === 'SEC'
      ? [
          `\u{1F6AA} Room: ${secRoom}`,
        ]
      : [
          `\u{1F3EB} Campus: ${campus}`,
          `\u{1F3E2} Block: ${block}`,
          `\u2B06\uFE0F Floor: ${floor}`,
          `\u{1F6AA} Room: ${room}`,
          `\u{1F5FA}\uFE0F Area: ${area}`,
        ];
  return [
    '\u{1F37F} MUNCHBOX - NEW ORDER ALERT! \u{1F37F}',
    `Order ID: ${clean(order.id)}`,
    `\u{1F464} Customer: ${clean(order.customerName)}`,
    ...itemLines,
    `\u{1F9FE} Total to Collect: ₹${Number(order.total) || 0}`,
    `\u{1F4B3} Payment: ${clean(order.payment)}`,
    '\u{1F4CD} Delivery Details:',
    ...deliveryLines,
  ].join('\n');
}

function whatsappOrderUrl(order) {
  return `https://api.whatsapp.com/send?phone=${adminWhatsAppNumber}&text=${encodeURIComponent(whatsappOrderText(order))}`;
}

function bindCheckout() {
  function showPendingWhatsappOrder(order) {
    const whatsappLink = document.getElementById('whatsapp-send-order');
    const confirmedBanner = document.getElementById('order-confirmed-banner');
    const placeOrderBtn = document.getElementById('place-order-btn');
    const status = document.getElementById('cart-admin-status');
    if (whatsappLink) {
      whatsappLink.href = whatsappOrderUrl(order);
      whatsappLink.hidden = false;
    }
    if (confirmedBanner) confirmedBanner.hidden = false;
    if (placeOrderBtn) placeOrderBtn.hidden = true;
    if (status) status.textContent = 'Order recorded. Click Send Order on WhatsApp to confirm and clear your bag.';
  }

  try {
    const pendingRaw = localStorage.getItem('munchboxPendingWhatsappOrder');
    if (pendingRaw) {
      const pendingOrder = JSON.parse(pendingRaw);
      if (pendingOrder && pendingOrder.id) showPendingWhatsappOrder(pendingOrder);
    }
  } catch {}

  document.addEventListener('click', async (event) => {
    const whatsappClick = event.target.closest('#whatsapp-send-order');
    if (whatsappClick) {
      try {
        const pending = JSON.parse(localStorage.getItem('munchboxPendingWhatsappOrder') || 'null');
        if (pending && navigator.clipboard?.writeText) navigator.clipboard.writeText(whatsappOrderText(pending)).catch(() => {});
        localStorage.removeItem('munchboxPendingWhatsappOrder');
      } catch {}
      save('munchboxStockDeductions', {});
      save('munchboxCart', {});
      save('munchboxCartMeta', {});
      window.setTimeout(() => { window.location.reload(); }, 300);
      return;
    }

    const button = event.target.closest('#place-order-btn');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    const items = orderItemsFromCart();
    const selected = (selector, attribute) => document.querySelector(selector)?.getAttribute(attribute) || '';
    const customer = {
      customerName: document.getElementById('customer-name')?.value.trim() || '',
      campus: selected('.campus-btn.bg-dark-surface-container-high', 'data-campus') || 'SEC',
      floor: document.getElementById('floor-select')?.value || '',
      block: selected('.block-btn.bg-dark-surface-container-high', 'data-block') || 'BN',
      roomNumber: document.getElementById('room-input')?.value.trim() || '',
    };
    const payment = document.querySelector('.pay-btn.bg-dark-surface-container-high')?.textContent.trim() || '';
    const wing = selected('.cart-wing-btn.bg-dark-primary', 'data-wing') || 'Noyyal';
    const status = document.getElementById('cart-admin-status');
    const placeOrderLabel = document.getElementById('place-order-label');
    button.disabled = true;
    if (placeOrderLabel) placeOrderLabel.textContent = 'Saving Order...';
    try {
      const response = await fetch('/api/orders', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, customer, payment, wing }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Order could not be placed. Please refresh and try again.');
      const order = result.order;
      save('munchboxDeliveryDetails', { ...customer, payment });
      let orders = [];
      try { orders = JSON.parse(localStorage.getItem('munchboxOrderHistory') || '[]'); } catch {}
      if (!Array.isArray(orders)) orders = [];
      if (order && order.id && !orders.some((entry) => entry.id === order.id)) orders.push(order);
      save('munchboxOrderHistory', orders);
      save('munchboxPendingWhatsappOrder', order);
      showPendingWhatsappOrder(order);
    } catch (error) {
      if (status) status.textContent = error.message;
      button.disabled = false;
      if (placeOrderLabel) placeOrderLabel.textContent = 'Try Again';
    }
  }, true);
}

function bindAdminLiveUpdates() {
  const notificationButton = document.getElementById('admin-notifications-btn');
  const notificationStatus = document.getElementById('admin-notification-status');
  const liveAlert = document.getElementById('admin-live-alert');
  const loadOrders = () => {
    try {
      const orders = JSON.parse(localStorage.getItem('munchboxOrderHistory') || '[]');
      return Array.isArray(orders) ? orders : [];
    } catch { return []; }
  };
  const knownOrderIds = new Set(loadOrders().map((order) => order.id).filter(Boolean));
  let checking = false;

  function updateNotificationButton() {
    if (!notificationButton || !notificationStatus) return;
    if (!('Notification' in window)) {
      notificationButton.disabled = true;
      notificationButton.textContent = 'Notifications unavailable';
      notificationStatus.textContent = 'This browser does not support desktop notifications.';
    } else if (Notification.permission === 'granted') {
      notificationButton.disabled = true;
      notificationButton.textContent = 'Notifications enabled';
      notificationStatus.textContent = 'Desktop alerts are enabled for new orders.';
    } else if (Notification.permission === 'denied') {
      notificationButton.disabled = true;
      notificationButton.textContent = 'Notifications blocked';
      notificationStatus.textContent = 'Allow notifications for this site in your browser settings.';
    } else {
      notificationButton.disabled = false;
      notificationButton.textContent = 'Enable notifications';
      notificationStatus.textContent = 'Enable desktop alerts to be notified while this admin page is open.';
    }
  }

  if (notificationButton) notificationButton.addEventListener('click', async () => {
    if (!('Notification' in window)) return;
    await Notification.requestPermission();
    updateNotificationButton();
  });
  updateNotificationButton();

  async function checkForNewOrders() {
    if (checking) return;
    checking = true;
    try {
      const data = await getJson('/api/admin/data');
      saveAdminOrders(data.orders);
      const newOrders = data.orders.filter((order) => order.id && !knownOrderIds.has(order.id));
      newOrders.forEach((order) => knownOrderIds.add(order.id));
      newOrders.forEach((order) => {
        const details = (Array.isArray(order.items) ? order.items : [])
          .map((item) => `${item.name} × ${item.quantity}`).join(', ');
        const message = `${order.customerName || 'Customer'} · ${details || 'Order details available in admin'}`;
        if (liveAlert) {
          liveAlert.textContent = `New order ${order.id}: ${message}`;
          liveAlert.hidden = false;
        }
        if ('Notification' in window && Notification.permission === 'granted') {
          const notification = new Notification(`New MUNCHBOX order ${order.id}`, {
            body: message,
            icon: '/favicon.svg',
            tag: `munchbox-order-${order.id}`,
          });
          notification.onclick = () => {
            window.focus();
            document.getElementById('admin-orders-list')?.scrollIntoView({ behavior: 'smooth' });
            notification.close();
          };
        }
      });
    } catch (error) {
      if (error.status === 401) {
        window.location.replace('/admin-login.html');
        return;
      }
      console.error('Could not check for new orders:', error.message);
    } finally {
      checking = false;
    }
  }

  window.setInterval(checkForNewOrders, 10000);
  window.addEventListener('focus', checkForNewOrders);
}

function bindAdminWrites() {
  let settingsTimer;
  const liveAlert = document.getElementById('admin-live-alert');
  const reportAdminWriteError = (message) => {
    if (!liveAlert) return;
    liveAlert.textContent = message;
    liveAlert.hidden = false;
  };
  const publishSettings = () => {
    clearTimeout(settingsTimer);
    settingsTimer = setTimeout(async () => {
      let settings = {};
      try { settings = JSON.parse(localStorage.getItem('munchboxAdminState') || '{}'); } catch {}
      try {
        const response = await fetch('/api/admin/settings', {
          method: 'PUT', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Admin settings could not be saved.');
      } catch (error) {
        reportAdminWriteError(`Could not save admin settings: ${error.message}`);
      }
    }, 150);
  };

  document.addEventListener('click', (event) => {
    if (event.target.closest('.orders-toggle-btn, .delivery-toggle-btn')) publishSettings();
    const publishButton = event.target.closest('#publish-inventory-btn');
    if (publishButton) setTimeout(async () => {
      let products = [];
      try { products = JSON.parse(localStorage.getItem('munchboxPublishedInventory') || '[]'); } catch {}
      const status = document.getElementById('inventory-publish-status');
      try {
        const response = await fetch('/api/admin/inventory', {
          method: 'PUT', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ products }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Inventory could not be saved.');
        if (status) status.textContent = 'Inventory saved to database.';
      } catch (error) { if (status) status.textContent = error.message; }
    }, 0);

    const deliveredButton = event.target.closest('.mark-delivered-btn');
    if (deliveredButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      deliveredButton.disabled = true;
      setTimeout(async () => {
        try {
          let orders = [];
          try { orders = JSON.parse(localStorage.getItem('munchboxOrderHistory') || '[]'); } catch {}
          if (!Array.isArray(orders)) orders = [];
          const order = orders.find((entry) => entry.id === deliveredButton.dataset.orderId);
          if (!order) throw new Error('Refresh the admin page and try again.');
          const response = await fetch('/api/admin/orders/' + encodeURIComponent(deliveredButton.dataset.orderId) + '/delivered', {
            method: 'POST', credentials: 'same-origin',
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(data.message || 'Order status could not be updated.');
          order.status = 'Delivered';
          order.deliveredAt = new Date().toISOString();
          saveAdminOrders(orders);
        } catch (error) {
          deliveredButton.disabled = false;
          reportAdminWriteError(`Could not update order status: ${error.message}`);
        }
      }, 0);
    }
  }, true);

  document.addEventListener('input', (event) => {
    if (event.target.matches('#delivery-restart-time, #orders-restart-time, #delivery-room-number')) publishSettings();
  });
}

export async function initializePage() {
  const path = window.location.pathname;
  try { await syncBeforePage(path); }
  catch (error) { console.error('Supabase data could not be loaded:', error.message); }

  const script = pageScripts[path] || pageScripts['/'];
  await script();
  await import('./brand.js');

  if (path === '/cart.html') bindCheckout();
  if (path === '/admin.html') {
    bindAdminWrites();
    bindAdminLiveUpdates();
  }
}
