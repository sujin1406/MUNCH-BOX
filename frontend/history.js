(function () {
  var list = document.getElementById('history-list');
  var empty = document.getElementById('history-empty');
  var dateTime = document.getElementById('history-datetime');
  var bagBadge = document.getElementById('history-bag-count');
  function updateBagCount() {
    var cart = {};
    try { cart = JSON.parse(localStorage.getItem('munchboxCart') || '{}'); } catch (e) {}
    var total = 0;
    if (cart && typeof cart === 'object') Object.keys(cart).forEach(function (name) { total += parseInt(cart[name], 10) || 0; });
    if (bagBadge) bagBadge.textContent = String(total);
  }

  function money(value) { return '₹' + (Number(value) || 0); }
  function getClearedBefore() {
    try {
      var raw = localStorage.getItem('munchboxHistoryClearedBefore');
      var ts = raw ? new Date(raw).getTime() : 0;
      return Number.isFinite(ts) ? ts : 0;
    } catch (e) { return 0; }
  }
  function commitPermanentClear(clearedAt) {
    try {
      localStorage.setItem('munchboxHistoryClearedBefore', clearedAt);
      localStorage.removeItem('munchboxHistoryPendingClear');
      var cutoff = new Date(clearedAt).getTime();
      var orders = JSON.parse(localStorage.getItem('munchboxOrderHistory') || '[]');
      if (Array.isArray(orders) && Number.isFinite(cutoff)) {
        localStorage.setItem('munchboxOrderHistory', JSON.stringify(orders.filter(function (entry) {
          var created = new Date(entry && entry.createdAt).getTime();
          return Number.isFinite(created) && created > cutoff;
        })));
      }
    } catch (e) {}
    fetch('/api/orders', {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ before: clearedAt })
    }).catch(function () {});
  }

  function getPendingClear() {
    try {
      var raw = localStorage.getItem('munchboxHistoryPendingClear');
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.expiresAt || !parsed.clearedAt) return null;
      if (Date.now() >= parsed.expiresAt) {
        commitPermanentClear(parsed.clearedAt);
        return null;
      }
      return parsed;
    } catch (e) { return null; }
  }

  function safeRead() {
    try {
      var orders = JSON.parse(localStorage.getItem('munchboxOrderHistory') || '[]');
      var listOrders = Array.isArray(orders) ? orders : [];
      var pending = JSON.parse(localStorage.getItem('munchboxPendingWhatsappOrder') || 'null');
      if (pending && pending.id) {
        listOrders = listOrders.filter(function (entry) { return entry.id !== pending.id; });
      }
      var pendingClear = getPendingClear();
      var pendingCutoff = pendingClear ? new Date(pendingClear.clearedAt).getTime() : 0;
      var cutoff = Math.max(getClearedBefore(), Number.isFinite(pendingCutoff) ? pendingCutoff : 0);
      if (!cutoff) return listOrders;
      return listOrders.filter(function (entry) {
        var created = new Date(entry && entry.createdAt).getTime();
        return Number.isFinite(created) && created > cutoff;
      });
    } catch (e) { return []; }
  }
  function fmtDate(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return 'Order date unavailable';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }
  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function render() {
    if (!list) return;
    var orders = safeRead().slice().reverse();
    list.replaceChildren();
    if (empty) empty.hidden = orders.length > 0;
    orders.forEach(function (order, index) {
      var status = order.status === 'Delivered' ? 'Delivered' : (order.status === 'Order Confirmed' ? 'Order Confirmed' : 'Yet to be delivered');
      var card = make('article', 'order-card');
      var head = make('div', 'order-head');
      var meta = make('div');
      meta.append(make('div', 'order-id', order.id || ('ORDER ' + (orders.length - index).toString().padStart(4, '0'))));
      meta.append(make('div', 'order-date', fmtDate(order.createdAt)));
      if (order.customerName) meta.append(make('div', 'customer-name', order.customerName));
      var pill = make('span', 'status-pill' + (status === 'Delivered' ? ' delivered' : ''), status);
      head.append(meta, pill);
      card.append(head);

      var timeline = make('div', 'status-timeline');
      var steps = ['Order Confirmed', 'Yet to be delivered', 'Delivered'];
      var current = status === 'Delivered' ? 2 : status === 'Order Confirmed' ? 0 : 1;
      steps.forEach(function (label, stepIndex) {
        var step = make('div', 'timeline-step' + (stepIndex < current ? ' complete' : stepIndex === current ? ' current' : ''));
        step.append(make('span', 'timeline-dot'));
        step.append(make('span', '', label));
        timeline.append(step);
      });
      card.append(timeline);

      var snacks = make('div', 'snack-list');
      (Array.isArray(order.items) ? order.items : []).forEach(function (product) {
        var row = make('div', 'snack-row');
        var productMeta = make('div');
        productMeta.append(make('div', 'snack-name', product.name || 'Snack'));
        productMeta.append(make('span', 'snack-qty', (parseInt(product.quantity, 10) || 0) + ' × ' + money(product.price)));
        row.append(productMeta, make('span', 'snack-total', money((parseInt(product.quantity, 10) || 0) * (Number(product.price) || 0))));
        snacks.append(row);
      });
      card.append(snacks);

      var foot = make('div', 'order-foot');
      var delivery = order.roomNumber ? 'Pickup / room ' + order.roomNumber : (order.wing || 'Noyyal') + ' delivery';
      foot.append(make('span', '', delivery), make('strong', 'order-total', 'Total ' + money(order.total)));
      card.append(foot);
      list.append(card);
    });
  }
  function updateDateTime() {
    if (!dateTime) return;
    var now = new Date();
    dateTime.textContent = fmtDate(now);
  }
  var clearHistoryBtn = document.getElementById('history-clear-btn');
  var undoBanner = document.getElementById('history-undo-banner');
  var undoBtn = document.getElementById('history-undo-btn');
  var undoTimer = null;

  function syncUndoUi() {
    var pendingClear = getPendingClear();
    if (clearHistoryBtn) {
      clearHistoryBtn.disabled = Boolean(pendingClear) || safeRead().length === 0;
    }
    if (!undoBanner || !undoBtn) return;
    if (!pendingClear) {
      undoBanner.hidden = true;
      if (undoTimer) { window.clearInterval(undoTimer); undoTimer = null; }
      return;
    }
    undoBanner.hidden = false;
    var updateCountdown = function () {
      var current = getPendingClear();
      if (!current) {
        undoBanner.hidden = true;
        if (undoTimer) { window.clearInterval(undoTimer); undoTimer = null; }
        render();
        syncUndoUi();
        return;
      }
      var secs = Math.max(1, Math.ceil((current.expiresAt - Date.now()) / 1000));
      undoBtn.textContent = 'Undo (' + secs + 's)';
    };
    updateCountdown();
    if (!undoTimer) undoTimer = window.setInterval(updateCountdown, 250);
  }

  render();
  syncUndoUi();
  updateBagCount();
  updateDateTime();
  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', function () {
      var now = Date.now();
      try {
        localStorage.setItem('munchboxHistoryPendingClear', JSON.stringify({
          clearedAt: new Date(now).toISOString(),
          expiresAt: now + 10000
        }));
      } catch (e) {}
      render();
      syncUndoUi();
    });
  }
  if (undoBtn) {
    undoBtn.addEventListener('click', function () {
      try { localStorage.removeItem('munchboxHistoryPendingClear'); } catch (e) {}
      render();
      syncUndoUi();
    });
  }
  document.querySelectorAll('.admin-settings-btn').forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      var icon = btn.querySelector('.admin-settings-icon');
      var target = btn.getAttribute('href');
      if (icon) icon.style.transform = 'rotate(180deg) scale(1.15)';
      window.setTimeout(function () { if (target) window.location.href = target; }, 220);
    });
  });
  window.addEventListener('storage', function (event) {
    if (event.key === 'munchboxOrderHistory' || event.key === 'munchboxPendingWhatsappOrder') render();
    if (event.key === 'munchboxCart') updateBagCount();
  });
  window.setInterval(updateDateTime, 60000);
})();
