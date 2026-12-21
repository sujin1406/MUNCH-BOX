(function hydrateBagFromStorage() {
  var bag;
  var published = [];
  var metadata = {};
  var stockDeductions = {};
  try { bag = JSON.parse(localStorage.getItem('munchboxCart') || '{}'); } catch (e) { bag = {}; }
  try { published = JSON.parse(localStorage.getItem('munchboxPublishedInventory') || '[]'); } catch (e) { published = []; }
  try { metadata = JSON.parse(localStorage.getItem('munchboxCartMeta') || '{}'); } catch (e) { metadata = {}; }
  try { stockDeductions = JSON.parse(localStorage.getItem('munchboxStockDeductions') || '{}'); } catch (e) { stockDeductions = {}; }
  if (!bag || typeof bag !== 'object' || Array.isArray(bag)) bag = {};
  if (!Array.isArray(published)) published = [];
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) metadata = {};
  if (!stockDeductions || typeof stockDeductions !== 'object' || Array.isArray(stockDeductions)) stockDeductions = {};

  var section = document.getElementById('bag-items-section');
  if (!section) return;
  var existing = Array.prototype.slice.call(section.querySelectorAll('.cart-item'));
  var templates = {};
  existing.forEach(function (card) {
    var name = card.querySelector('h2') ? card.querySelector('h2').textContent.trim() : '';
    if (name) templates[name.toLowerCase()] = card;
  });
  var template = existing[0];
  if (!template) return;

  var catalog = {
    'Masala Crunch Sev': { category: 'Namkeen', price: 20, stock: 6 },
    'Aloo Bhujia Classic': { category: 'Namkeen', price: 25, stock: 4 },
    'Butter Cream Wafers': { category: 'Biscuits', price: 30, stock: 3 },
    'Mint Lime Cooler': { category: 'Juice', price: 35, stock: 2 },
    'Dark Roasted Cocoa Bar': { category: 'Chocolates', price: 45, stock: 0 }
  };
  published.forEach(function (product) { if (product && product.name) catalog[product.name] = product; });
  existing.forEach(function (card) { card.remove(); });

  Object.keys(bag).forEach(function (name) {
    var quantity = Math.max(0, parseInt(bag[name], 10) || 0);
    if (!quantity) return;
    var product = catalog[name] || {};
    var meta = metadata[name] || {};
    var oldCard = templates[name.toLowerCase()];
    var price = Number(meta.price || product.price || (oldCard && oldCard.getAttribute('data-price'))) || 0;
    var baseStock = parseInt(meta.stock || product.stock || (oldCard && oldCard.getAttribute('data-stock')) || quantity, 10) || quantity;
    var stock = Math.max(quantity, Math.max(0, baseStock - (parseInt(stockDeductions[name], 10) || 0)));
    var card = template.cloneNode(true);
    card.hidden = false;
    card.setAttribute('data-product-name', name);
    card.setAttribute('data-price', String(price));
    card.setAttribute('data-stock', String(stock));
    var title = card.querySelector('h2');
    var availability = card.querySelector('.flex-1 .font-label');
    var value = card.querySelector('.qty-value');
    var lineTotal = card.querySelector('.line-total');
    var group = card.querySelector('[role="group"]');
    var remove = card.querySelector('.remove-item');
    if (title) title.textContent = name;
    if (availability) { availability.classList.add('cart-availability'); availability.textContent = 'AVAILABLE - ' + Math.max(0, stock - quantity); }
    if (value) value.textContent = String(quantity);
    if (lineTotal) lineTotal.textContent = '₹' + (price * quantity);
    if (group) group.setAttribute('aria-label', 'Quantity for ' + name);
    if (remove) remove.setAttribute('aria-label', 'Remove ' + name);

    var imageFrame = card.querySelector('.led-frame');
    var img = card.querySelector('img');
    var source = product.image || meta.image || (oldCard && oldCard.querySelector('img') && oldCard.querySelector('img').src) || '';
    if (source && img) { img.src = source; img.alt = name; }
    else if (imageFrame) {
      if (img) img.remove();
      imageFrame.classList.add('flex', 'items-center', 'justify-center');
      var icon = document.createElement('span');
      icon.className = 'material-symbols-outlined text-dark-primary';
      icon.textContent = 'inventory_2';
      imageFrame.appendChild(icon);
    }
    if (product.ledColor) {
      var parts = String(product.ledColor).split(',').map(Number);
      if (parts.length === 3 && parts.every(function (n) { return Number.isFinite(n) && n >= 0 && n <= 255; })) {
        var r = Math.round(parts[0]), g = Math.round(parts[1]), b = Math.round(parts[2]);
        var border = 'rgba(' + r + ',' + g + ',' + b + ',0.72)';
        var glow = '0 0 14px rgba(' + r + ',' + g + ',' + b + ',0.28), inset 0 0 12px rgba(' + r + ',' + g + ',' + b + ',0.14)';
        card.style.borderColor = border;
        card.style.boxShadow = glow;
        if (imageFrame) {
          imageFrame.style.borderColor = border;
          imageFrame.style.boxShadow = glow;
        }
      }
    }
    section.insertBefore(card, document.getElementById('empty-bag-state'));
  });
})();

(function () {
      var footerDt = document.getElementById('footer-datetime');
      if (footerDt) {
        var now = new Date();
        var dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        var timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        footerDt.textContent = dateStr + ' · ' + timeStr;
      }

      document.querySelectorAll('.adaptive-led-img').forEach(function (img) {
        function applyLed() {
          try {
            var canvas = document.createElement('canvas');
            canvas.width = 16;
            canvas.height = 16;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, 16, 16);
            var data = ctx.getImageData(0, 0, 16, 16).data;
            var r = 0, g = 0, b = 0, count = 0;
            for (var i = 0; i < data.length; i += 4) {
              var pr = data[i], pg = data[i + 1], pb = data[i + 2];
              var max = Math.max(pr, pg, pb), min = Math.min(pr, pg, pb);
              if (max > 35 && (max - min) > 15) {
                r += pr; g += pg; b += pb; count++;
              }
            }
            if (count > 0) {
              r = Math.round(r / count);
              g = Math.round(g / count);
              b = Math.round(b / count);
              var targets = [img.closest('.led-frame'), img.closest('.cart-item')];
              targets.forEach(function (el) {
                if (el) {
                  el.style.borderColor = 'rgba(' + r + ',' + g + ',' + b + ',0.72)';
                  el.style.boxShadow = '0 0 14px rgba(' + r + ',' + g + ',' + b + ',0.28), inset 0 0 12px rgba(' + r + ',' + g + ',' + b + ',0.14)';
                }
              });
            }
          } catch (e) {}
        }
        if (img.complete) applyLed();
        else img.addEventListener('load', applyLed);
      });

      var bagCountText = document.getElementById('bag-count-text');
      var bagBtn = document.getElementById('bag-button');
      var subtotalVal = document.getElementById('subtotal-val');
      var totalVal = document.getElementById('total-val');
      var placeOrderBtn = document.getElementById('place-order-btn');
      var placeOrderLabel = document.getElementById('place-order-label');
      var emptyState = document.getElementById('empty-bag-state');
      var wingNote = document.getElementById('cart-wing-note');
      var confirmedBanner = document.getElementById('order-confirmed-banner');
      var bagItemsSection = document.getElementById('bag-items-section');
  var adminStatus = document.getElementById('cart-admin-status');
      var roomSection = document.getElementById('room-section');
      var roomInput = document.getElementById('room-input');
      var customerNameInput = document.getElementById('customer-name');
      var floorSelect = document.getElementById('floor-select');
      var secBlockWrap = document.getElementById('sec-block-wrap');
      var roomPrefixHint = document.getElementById('room-prefix-hint');
      var paymentSection = document.getElementById('payment-section');
      var totalsSection = document.getElementById('totals-section');
      var etaLabel = document.getElementById('cart-eta-label');
      var isAnnex = false;
  var savedDeliveryDetails = {};
  try { savedDeliveryDetails = JSON.parse(localStorage.getItem('munchboxDeliveryDetails') || '{}'); } catch (e) { savedDeliveryDetails = {}; }
  if (!savedDeliveryDetails || typeof savedDeliveryDetails !== 'object' || Array.isArray(savedDeliveryDetails)) savedDeliveryDetails = {};
  if (customerNameInput && savedDeliveryDetails.customerName) customerNameInput.value = savedDeliveryDetails.customerName;
  var adminState = {};
  try { adminState = JSON.parse(localStorage.getItem('munchboxAdminState') || '{}'); } catch (e) { adminState = {}; }
  var ordersAvailable = adminState.ordersAvailable !== false;
  var deliveryAvailable = adminState.deliveryAvailable !== false;
  if (roomInput) roomInput.value = savedDeliveryDetails.roomNumber || adminState.roomNumber || roomInput.value;
      var selectedCampus = savedDeliveryDetails.campus === 'SIMATS' ? 'SIMATS' : 'SEC';
      var selectedFloor = parseInt(savedDeliveryDetails.floor, 10) || 2;
      var selectedBlock = savedDeliveryDetails.block === 'B' ? 'B' : 'BN';
      if (savedDeliveryDetails.payment) {
        document.querySelectorAll('.pay-btn').forEach(function (button) {
          var selected = button.textContent.trim() === savedDeliveryDetails.payment;
          button.className = selected
            ? 'pay-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface'
            : 'pay-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant';
        });
      }

      function ordinalFloor(n) {
        if (n === 1) return '1st Floor';
        if (n === 2) return '2nd Floor';
        if (n === 3) return '3rd Floor';
        return n + 'th Floor';
      }

      function renderFloorOptions() {
        if (!floorSelect) return;
        var minFloor = selectedCampus === 'SEC' ? 1 : 4;
        var maxFloors = selectedCampus === 'SEC' ? 7 : 10;
        if (selectedFloor < minFloor) selectedFloor = minFloor;
        if (selectedFloor > maxFloors) selectedFloor = maxFloors;
        floorSelect.innerHTML = '';
        for (var i = minFloor; i <= maxFloors; i++) {
          var opt = document.createElement('option');
          opt.value = String(i);
          opt.textContent = ordinalFloor(i);
          if (i === selectedFloor) opt.selected = true;
          floorSelect.appendChild(opt);
        }
      }

      function syncDropPointUI(updateRoomValue) {
        var showSecBlock = selectedCampus === 'SEC' && selectedFloor <= 3;
        if (secBlockWrap) secBlockWrap.hidden = !showSecBlock;

        document.querySelectorAll('.campus-btn').forEach(function (b) {
          var active = b.getAttribute('data-campus') === selectedCampus;
          b.className = active
            ? 'campus-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface'
            : 'campus-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant';
        });

        document.querySelectorAll('.block-btn').forEach(function (b) {
          var active = b.getAttribute('data-block') === selectedBlock;
          b.className = active
            ? 'block-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface'
            : 'block-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant';
        });

        var sampleRoom;
        if (showSecBlock) {
          sampleRoom = selectedBlock + selectedFloor + '04';
          if (roomPrefixHint) roomPrefixHint.textContent = 'STARTS WITH ' + selectedBlock;
        } else {
          sampleRoom = String(selectedFloor) + '04';
          if (roomPrefixHint) roomPrefixHint.textContent = selectedCampus + ' FLOOR ' + selectedFloor;
        }

        if (roomInput) {
          roomInput.placeholder = 'e.g. ' + sampleRoom;
          if (updateRoomValue) {
            roomInput.value = sampleRoom;
          }
        }
      }

      function syncAllControls() {
        if (bagItemsSection) {
          bagItemsSection.classList.toggle('opacity-40', isAnnex);
          bagItemsSection.classList.toggle('pointer-events-none', isAnnex);
        }
        if (roomSection) {
          roomSection.classList.toggle('opacity-40', isAnnex);
          roomSection.classList.toggle('pointer-events-none', isAnnex);
        }
        if (roomInput) roomInput.disabled = isAnnex;
        if (floorSelect) floorSelect.disabled = isAnnex;
        document.querySelectorAll('.campus-btn, .block-btn').forEach(function (b) {
          b.disabled = isAnnex;
        });
        if (paymentSection) {
          paymentSection.classList.toggle('opacity-40', isAnnex);
          paymentSection.classList.toggle('pointer-events-none', isAnnex);
        }
        if (totalsSection) {
          totalsSection.classList.toggle('opacity-40', isAnnex);
        }
        if (etaLabel) {
          etaLabel.textContent = isAnnex ? 'SOON' : '8 MIN ETA';
          etaLabel.className = isAnnex
            ? 'font-label text-label-sm uppercase text-dark-on-surface-variant shrink-0 whitespace-nowrap'
            : 'font-label text-label-sm uppercase text-success shrink-0 whitespace-nowrap';
        }
        document.querySelectorAll('.pay-btn').forEach(function (b) {
          b.disabled = isAnnex;
        });
        document.querySelectorAll('.cart-item').forEach(function (item) {
          var maxStock = parseInt(item.getAttribute('data-stock') || '0', 10);
          var cur = parseInt(item.querySelector('.qty-value').textContent || '0', 10);
          item.querySelector('.qty-minus').disabled = isAnnex || cur <= 1;
          item.querySelector('.qty-plus').disabled = isAnnex || cur >= maxStock;
          item.querySelector('.remove-item').disabled = isAnnex;
        });
        if (confirmedBanner && isAnnex) confirmedBanner.hidden = true;
      }

      function recalc() {
        var totalQty = 0;
        var totalAmt = 0;
        var visibleItems = 0;
        var currentCart = {};
        document.querySelectorAll('.cart-item').forEach(function (item) {
          if (item.hidden) return;
          visibleItems++;
          var price = parseInt(item.getAttribute('data-price') || '0', 10);
          var qty = parseInt(item.querySelector('.qty-value').textContent || '0', 10);
          var availableLabel = item.querySelector('.cart-availability') || item.querySelector('.flex-1 .font-label');
          if (availableLabel) {
            availableLabel.classList.add('cart-availability');
            availableLabel.textContent = 'AVAILABLE - ' + Math.max(0, (parseInt(item.getAttribute('data-stock') || '0', 10) || 0) - qty);
          }
          var name = item.getAttribute('data-product-name') || (item.querySelector('h2') && item.querySelector('h2').textContent.trim()) || '';
          if (name && qty > 0) currentCart[name] = qty;
          totalQty += qty;
          totalAmt += price * qty;
          var lineEl = item.querySelector('.line-total');
          if (lineEl) lineEl.textContent = '₹' + (price * qty);
        });

        try { localStorage.setItem('munchboxCart', JSON.stringify(currentCart)); } catch (e) {}

        if (bagCountText) bagCountText.textContent = String(totalQty);
        if (bagBtn) bagBtn.setAttribute('aria-label', 'Bag with ' + totalQty + ' items');
        if (subtotalVal) subtotalVal.textContent = '₹' + totalAmt;
        if (totalVal) totalVal.textContent = '₹' + totalAmt;
        if (placeOrderLabel) placeOrderLabel.textContent = isAnnex ? 'Annex Unavailable' : ('Place Order · ₹' + totalAmt);
        if (placeOrderBtn) {
          var missingName = !customerNameInput || !customerNameInput.value.trim();
          placeOrderBtn.disabled = isAnnex || !ordersAvailable || totalQty === 0 || missingName;
          placeOrderBtn.classList.toggle('opacity-40', isAnnex || !ordersAvailable || totalQty === 0 || missingName);
          placeOrderBtn.classList.toggle('cursor-not-allowed', isAnnex || !ordersAvailable || totalQty === 0 || missingName);
        }
        if (adminStatus) {
          if (!ordersAvailable) adminStatus.textContent = 'Orders are closed' + (adminState.ordersRestartTime ? ' · resume at ' + adminState.ordersRestartTime : '') + '.';
          else if (!deliveryAvailable) adminStatus.textContent = 'Delivery paused' + (adminState.restartTime ? ' · resume at ' + adminState.restartTime : '') + (adminState.roomNumber ? ' · pickup from room ' + adminState.roomNumber : ' · choose a room for pickup') + '.';
          else adminStatus.textContent = '';
        }
        if (placeOrderLabel) {
          if (isAnnex) placeOrderLabel.textContent = 'Annex Unavailable';
          else if (!ordersAvailable) placeOrderLabel.textContent = 'Orders Closed';
          else if (totalQty > 0 && (!customerNameInput || !customerNameInput.value.trim())) placeOrderLabel.textContent = 'Enter Your Name';
          else placeOrderLabel.textContent = 'Place Order · ₹' + totalAmt;
        }
        if (emptyState) emptyState.hidden = visibleItems > 0;
        syncAllControls();
      }

      document.querySelectorAll('.campus-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (isAnnex) return;
          var nextCampus = btn.getAttribute('data-campus') || 'SEC';
          if (nextCampus !== selectedCampus) {
            selectedCampus = nextCampus;
            selectedFloor = selectedCampus === 'SEC' ? 2 : 4;
          }
          renderFloorOptions();
          syncDropPointUI(true);
        });
      });

      if (floorSelect) {
        floorSelect.addEventListener('change', function () {
          if (isAnnex) return;
          selectedFloor = parseInt(floorSelect.value, 10) || 1;
          syncDropPointUI(true);
        });
      }

      document.querySelectorAll('.block-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (isAnnex) return;
          selectedBlock = btn.getAttribute('data-block') || 'BN';
          syncDropPointUI(true);
        });
      });

      document.querySelectorAll('.cart-item').forEach(function (item) {
        var maxStock = parseInt(item.getAttribute('data-stock') || '0', 10);
        var minusBtn = item.querySelector('.qty-minus');
        var plusBtn = item.querySelector('.qty-plus');
        var removeBtn = item.querySelector('.remove-item');
        var valEl = item.querySelector('.qty-value');

        minusBtn.addEventListener('click', function () {
          if (isAnnex) return;
          var cur = parseInt(valEl.textContent, 10) || 0;
          if (cur > 1) {
            valEl.textContent = String(cur - 1);
            recalc();
          }
        });
        plusBtn.addEventListener('click', function () {
          if (isAnnex) return;
          var cur = parseInt(valEl.textContent, 10) || 0;
          if (cur < maxStock) {
            valEl.textContent = String(cur + 1);
            recalc();
          }
        });
        removeBtn.addEventListener('click', function () {
          if (isAnnex) return;
          item.hidden = true;
          recalc();
        });
      });

      document.querySelectorAll('.cart-wing-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var wing = btn.getAttribute('data-wing');
          isAnnex = wing === 'Annex';
          document.querySelectorAll('.cart-wing-btn').forEach(function (b) {
            var active = b === btn;
            if (active) {
              b.className = 'cart-wing-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-primary text-dark-on-primary';
            } else {
              b.className = 'cart-wing-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant';
            }
          });
          if (wingNote) wingNote.hidden = !isAnnex;
          recalc();
        });
      });

      document.querySelectorAll('.pay-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (isAnnex) return;
          document.querySelectorAll('.pay-btn').forEach(function (b) {
            if (b === btn) {
              b.className = 'pay-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface';
            } else {
              b.className = 'pay-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant';
            }
          });
        });
      });

      if (placeOrderBtn && confirmedBanner) {
        placeOrderBtn.addEventListener('click', function () {
          if (isAnnex || !ordersAvailable) return;
          var items = [];
          var total = 0;
          document.querySelectorAll('.cart-item').forEach(function (item) {
            if (item.hidden) return;
            var name = item.getAttribute('data-product-name') || (item.querySelector('h2') && item.querySelector('h2').textContent.trim()) || 'Snack';
            var quantity = parseInt(item.querySelector('.qty-value').textContent, 10) || 0;
            var price = parseInt(item.getAttribute('data-price') || '0', 10) || 0;
            if (quantity > 0) { items.push({ name: name, quantity: quantity, price: price }); total += quantity * price; }
          });
          if (!items.length) return;
          var history = [];
          try { history = JSON.parse(localStorage.getItem('munchboxOrderHistory') || '[]'); } catch (e) { history = []; }
          if (!Array.isArray(history)) history = [];
          var roomNumber = roomInput ? roomInput.value.trim() : '';
          var selectedPayment = document.querySelector('.pay-btn.bg-dark-surface-container-high');
          var customerDetails = {
            customerName: customerNameInput ? customerNameInput.value.trim() : '',
            campus: selectedCampus,
            floor: selectedFloor,
            block: selectedBlock,
            roomNumber: roomNumber,
            payment: selectedPayment ? selectedPayment.textContent.trim() : ''
          };
          try { localStorage.setItem('munchboxDeliveryDetails', JSON.stringify(customerDetails)); } catch (e) {}
          history.push({
            id: 'MB-' + Date.now().toString().slice(-8),
            createdAt: new Date().toISOString(),
            status: 'Yet to be delivered',
            confirmedAt: new Date().toISOString(),
            deliveredAt: null,
            items: items,
            total: total,
            payment: customerDetails.payment,
            customerName: customerDetails.customerName,
            wing: isAnnex ? 'Annex' : 'Noyyal',
            roomNumber: roomNumber,
            campus: selectedCampus,
            floor: selectedFloor,
            block: selectedBlock
          });
          try { localStorage.setItem('munchboxOrderHistory', JSON.stringify(history)); } catch (e) {}
          var stockDeductions = {};
          try { stockDeductions = JSON.parse(localStorage.getItem('munchboxStockDeductions') || '{}'); } catch (e) { stockDeductions = {}; }
          if (!stockDeductions || typeof stockDeductions !== 'object' || Array.isArray(stockDeductions)) stockDeductions = {};
          items.forEach(function (item) {
            stockDeductions[item.name] = (parseInt(stockDeductions[item.name], 10) || 0) + item.quantity;
          });
          try { localStorage.setItem('munchboxStockDeductions', JSON.stringify(stockDeductions)); } catch (e) {}
          document.querySelectorAll('.cart-item').forEach(function (item) { item.hidden = true; });
          try { localStorage.setItem('munchboxCart', '{}'); } catch (e) {}
          try { localStorage.setItem('munchboxCartMeta', '{}'); } catch (e) {}
          recalc();
          window.location.href = 'history.html';
        });
      }
      renderFloorOptions();
      syncDropPointUI(false);
      if (customerNameInput) customerNameInput.addEventListener('input', function () {
        savedDeliveryDetails.customerName = customerNameInput.value.trim();
        try { localStorage.setItem('munchboxDeliveryDetails', JSON.stringify(savedDeliveryDetails)); } catch (e) {}
        recalc();
      });
      recalc();
      document.querySelectorAll('.admin-settings-btn').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          var target = btn.getAttribute('href');
          var icon = btn.querySelector('.admin-settings-icon');
          if (icon) {
            icon.style.transform = 'rotate(180deg) scale(1.15)';
          }
          setTimeout(function () {
            if (target) window.location.href = target;
          }, 220);
        });
      });
    })();
