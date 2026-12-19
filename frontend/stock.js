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
              var frame = img.closest('.led-frame');
              if (frame) {
                frame.style.borderColor = 'rgba(' + r + ',' + g + ',' + b + ',0.72)';
                frame.style.boxShadow = '0 0 14px rgba(' + r + ',' + g + ',' + b + ',0.28), inset 0 0 12px rgba(' + r + ',' + g + ',' + b + ',0.14)';
              }
            }
          } catch (e) {}
        }
        if (img.complete) applyLed();
        else img.addEventListener('load', applyLed);
      });

      var pills = document.querySelectorAll('.cat-pill');
      var sections = document.querySelectorAll('.category-section');
      var searchToggle = document.getElementById('search-toggle-btn');
      var searchPanel = document.getElementById('search-bar-panel');
      var searchInput = document.getElementById('stock-search-input');
      var searchClear = document.getElementById('search-clear-btn');
      var countLabel = document.getElementById('visible-count-label');
      var activeCategory = 'all';
      var noResults = document.getElementById('stock-no-results');

      function applyFilters() {
        var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        var visibleCount = 0;
        sections.forEach(function (sec) {
          var cat = sec.getAttribute('data-category');
          var catMatch = activeCategory === 'all' || cat === activeCategory;
          var cards = sec.querySelectorAll('.stock-card');
          var sectionVisible = 0;
          cards.forEach(function (card) {
            var name = (card.getAttribute('data-product-name') || '').toLowerCase();
            var show = catMatch && (!query || name.indexOf(query) !== -1);
            card.hidden = !show;
            if (show) { sectionVisible++; visibleCount++; }
          });
          sec.hidden = sectionVisible === 0;
        });
        if (countLabel) {
          countLabel.textContent = visibleCount + (visibleCount === 1 ? ' ITEM' : ' ITEMS');
        }
        if (noResults) noResults.hidden = visibleCount !== 0;
      }

      pills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          activeCategory = pill.getAttribute('data-cat-filter');
          pills.forEach(function (p) {
            var active = p === pill;
            p.setAttribute('aria-selected', active ? 'true' : 'false');
            if (active) {
              p.className = 'cat-pill px-gutter-md py-gutter-xs rounded-full bg-dark-primary text-dark-on-primary border border-dark-primary transition-colors duration-state-change ease-state-change';
            } else {
              p.className = 'cat-pill px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant transition-colors duration-state-change ease-state-change';
            }
          });
          applyFilters();
        });
      });

      if (searchToggle && searchPanel) {
        searchToggle.addEventListener('click', function () {
          var open = searchPanel.hidden;
          searchPanel.hidden = !open;
          searchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
          if (open && searchInput) searchInput.focus();
        });
      }
      if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
      }
      if (searchClear && searchInput) {
        searchClear.addEventListener('click', function () {
          searchInput.value = '';
          applyFilters();
        });
      }

      var bagCountText = document.getElementById('bag-count-text');
      var bagBtn = document.getElementById('bag-button');
      var savedBag = {};
      try { savedBag = JSON.parse(localStorage.getItem('munchboxCart') || '{}'); } catch (e) { savedBag = {}; }
      if (!savedBag || typeof savedBag !== 'object' || Array.isArray(savedBag)) savedBag = {};
      document.querySelectorAll('.stock-card').forEach(function (card) {
        var name = card.getAttribute('data-product-name') || '';
        var value = card.querySelector('.qty-value');
        if (!name || !value) return;
        var max = parseInt(card.getAttribute('data-stock') || '0', 10) || 0;
        var savedQuantity = Object.prototype.hasOwnProperty.call(savedBag, name) ? parseInt(savedBag[name], 10) || 0 : 0;
        value.textContent = String(Math.min(max, Math.max(0, savedQuantity)));
      });

      function updateBagTotal() {
        var total = 0;
        document.querySelectorAll('.stock-card').forEach(function (card) {
          var name = card.getAttribute('data-product-name') || '';
          var value = card.querySelector('.qty-value');
          if (!name || !value) return;
          var qty = parseInt(value.textContent, 10) || 0;
          if (qty > 0) savedBag[name] = qty;
          else delete savedBag[name];
        });
        Object.keys(savedBag).forEach(function (name) { total += parseInt(savedBag[name], 10) || 0; });
        try { localStorage.setItem('munchboxCart', JSON.stringify(savedBag)); } catch (e) {}
        if (bagCountText) bagCountText.textContent = String(total);
        if (bagBtn) bagBtn.setAttribute('aria-label', 'Bag with ' + total + ' items');
      }

      document.querySelectorAll('.stock-card').forEach(function (card) {
        var maxStock = parseInt(card.getAttribute('data-stock') || '0', 10);
        var minusBtn = card.querySelector('.qty-minus');
        var plusBtn = card.querySelector('.qty-plus');
        var valEl = card.querySelector('.qty-value');
        var stockLabel = card.querySelector('.stock-label');
        if (!minusBtn || !plusBtn || !valEl) return;

        function syncButtons() {
          var cur = parseInt(valEl.textContent, 10) || 0;
          minusBtn.disabled = parseInt(card.getAttribute('data-stock') || '0', 10) <= 0 || cur <= 0;
          var currentMax = parseInt(card.getAttribute('data-stock') || '0', 10);
          plusBtn.disabled = currentMax <= 0 || cur >= currentMax;
          if (stockLabel && currentMax > 0) stockLabel.textContent = 'Available - ' + Math.max(0, currentMax - cur);
        }
        syncButtons();

        minusBtn.addEventListener('click', function () {
          var cur = parseInt(valEl.textContent, 10) || 0;
          if (cur > 0) {
            valEl.textContent = String(cur - 1);
            syncButtons();
            updateBagTotal();
          }
        });
        plusBtn.addEventListener('click', function () {
          var cur = parseInt(valEl.textContent, 10) || 0;
          var currentMax = parseInt(card.getAttribute('data-stock') || '0', 10);
          if (cur < currentMax) {
            valEl.textContent = String(cur + 1);
            syncButtons();
            updateBagTotal();
          }
        });

        card.classList.add('cursor-pointer');
      });
      updateBagTotal();
      document.addEventListener('click', function (e) {
        var card = e.target.closest('.stock-card');
        if (!card || e.target.closest('button') || e.target.closest('[role="group"]')) return;
        var section = card.closest('.category-section');
        var label = card.querySelector('.stock-label');
        var priceEl = card.querySelector('.product-price, .text-dark-primary');
        var image = card.querySelector('img');
        var availableMatch = label && label.textContent.match(/[0-9]+/);
        var url = new URL('item.html', window.location.href);
        url.searchParams.set('name', card.getAttribute('data-product-name') || (card.querySelector('h2') && card.querySelector('h2').textContent.trim()) || 'Snack');
        url.searchParams.set('category', card.getAttribute('data-category') || (section && section.getAttribute('data-category')) || 'Snacks');
        url.searchParams.set('price', card.getAttribute('data-price') || (priceEl && priceEl.textContent.replace(/[^0-9.]/g, '')) || '0');
        url.searchParams.set('stock', label && /unavailable/i.test(label.textContent) ? '0' : (availableMatch ? availableMatch[0] : card.getAttribute('data-stock') || '0'));
        if (image && image.src && /^https?:/i.test(image.src)) url.searchParams.set('image', image.src);
        window.location.href = url.toString();
      });
      var bagBtn = document.getElementById('bag-button');
      if (bagBtn) {
        bagBtn.addEventListener('click', function () {
          window.location.href = 'cart.html';
        });
      }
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

(function () {
      var inventory;
      var stockDeductions = {};
      try { inventory = JSON.parse(localStorage.getItem('munchboxPublishedInventory') || '[]'); } catch (e) { inventory = []; }
      try { stockDeductions = JSON.parse(localStorage.getItem('munchboxStockDeductions') || '{}'); } catch (e) { stockDeductions = {}; }
      if (!Array.isArray(inventory)) inventory = [];
      if (!stockDeductions || typeof stockDeductions !== 'object' || Array.isArray(stockDeductions)) stockDeductions = {};
      var savedBag = {};
      try { savedBag = JSON.parse(localStorage.getItem('munchboxCart') || '{}'); } catch (e) { savedBag = {}; }
      if (!savedBag || typeof savedBag !== 'object' || Array.isArray(savedBag)) savedBag = {};

      document.querySelectorAll('.stock-card').forEach(function (card) {
        var name = card.getAttribute('data-product-name') || '';
        var deduction = parseInt(stockDeductions[name], 10) || 0;
        if (!name || !deduction) return;
        var maxStock = Math.max(0, (parseInt(card.getAttribute('data-stock') || '0', 10) || 0) - deduction);
        var qtyEl = card.querySelector('.qty-value');
        var qty = qtyEl ? Math.min(maxStock, parseInt(qtyEl.textContent, 10) || 0) : 0;
        card.setAttribute('data-stock', String(maxStock));
        if (qtyEl) qtyEl.textContent = String(qty);
        var available = card.querySelector('.stock-label');
        if (available) available.textContent = maxStock > 0 ? 'Available - ' + (maxStock - qty) : 'Unavailable';
        var minus = card.querySelector('.qty-minus');
        var plus = card.querySelector('.qty-plus');
        if (minus) minus.disabled = qty <= 0;
        if (plus) plus.disabled = qty >= maxStock;
        card.classList.toggle('opacity-50', maxStock <= 0);
        if (maxStock <= 0) card.setAttribute('aria-disabled', 'true');
        else card.removeAttribute('aria-disabled');
      });

      function refreshBagCount() {
        var total = 0;
        var currentBag = {};
        document.querySelectorAll('.stock-card').forEach(function (card) {
          var name = card.getAttribute('data-product-name') || '';
          var value = card.querySelector('.qty-value');
          var qty = value ? parseInt(value.textContent, 10) || 0 : 0;
          if (name && qty > 0) currentBag[name] = qty;
        });
        try { localStorage.setItem('munchboxCart', JSON.stringify(currentBag)); } catch (e) {}
        Object.keys(currentBag).forEach(function (name) { total += currentBag[name]; });
        var count = document.getElementById('bag-count-text');
        var bag = document.getElementById('bag-button');
        if (count) count.textContent = String(total);
        if (bag) bag.setAttribute('aria-label', 'Bag with ' + total + ' items');
      }

      function applyProductLedColor(card, imageFrame, ledColor) {
        if (!ledColor || typeof ledColor !== 'string') return;
        var parts = ledColor.split(',').map(Number);
        if (parts.length !== 3 || parts.some(function (n) { return !Number.isFinite(n) || n < 0 || n > 255; })) return;
        var r = Math.round(parts[0]), g = Math.round(parts[1]), b = Math.round(parts[2]);
        var border = 'rgba(' + r + ',' + g + ',' + b + ',0.72)';
        if (card) {
          card.style.borderColor = border;
          card.style.boxShadow = '0 0 14px rgba(' + r + ',' + g + ',' + b + ',0.28), inset 0 0 12px rgba(' + r + ',' + g + ',' + b + ',0.14)';
        }
        if (imageFrame) {
          imageFrame.style.borderColor = border;
          imageFrame.style.boxShadow = '0 0 14px rgba(' + r + ',' + g + ',' + b + ',0.28), inset 0 0 12px rgba(' + r + ',' + g + ',' + b + ',0.14)';
        }
      }

      function makeProductCard(product, section) {
        var grid = section.querySelector('.grid');
        if (!grid) return null;
        var card = document.createElement('article');
        card.className = 'stock-card bg-dark-surface-container-lowest border border-dark-outline-variant rounded-sm p-gutter-md flex flex-col gap-gutter-md';
        card.setAttribute('data-product-name', product.name);
        card.setAttribute('data-stock', String(product.stock));
        var imageFrame = document.createElement('div');
        imageFrame.className = 'led-frame w-full aspect-square rounded-md overflow-hidden bg-dark-surface-container p-gutter-xs flex items-center justify-center';
        if (product.image) {
          var image = document.createElement('img');
          image.src = product.image;
          image.alt = product.name;
          image.className = 'w-full h-full object-cover rounded-sm';
          imageFrame.appendChild(image);
        } else {
          var icon = document.createElement('span');
          icon.className = 'material-symbols-outlined text-dark-primary';
          icon.textContent = 'inventory_2';
          imageFrame.appendChild(icon);
        }
        var info = document.createElement('div');
        info.className = 'flex flex-col gap-gutter-sm';
        var title = document.createElement('h2');
        title.className = 'font-headline text-headline-md text-dark-on-surface';
        title.textContent = product.name;
        var row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant';
        var priceAndStock = document.createElement('div');
        priceAndStock.className = 'flex items-center gap-gutter-xs min-w-0';
        var price = document.createElement('span');
        price.className = 'product-price font-headline text-headline-md text-dark-primary tabular-nums';
        price.textContent = '₹' + product.price;
        var available = document.createElement('span');
        available.className = 'stock-label font-label text-label-sm uppercase text-dark-on-surface-variant tabular-nums';
        var qtyGroup = document.createElement('div');
        qtyGroup.className = 'flex items-center gap-gutter-sm bg-dark-surface-container border border-dark-outline-variant rounded-sm p-gutter-xs';
        qtyGroup.setAttribute('role', 'group');
        qtyGroup.setAttribute('aria-label', 'Quantity for ' + product.name);
        var minus = document.createElement('button');
        minus.type = 'button'; minus.className = 'qty-minus w-8 h-8'; minus.textContent = '−'; minus.setAttribute('aria-label', 'Decrease quantity');
        var value = document.createElement('span');
        value.className = 'qty-value font-label text-label-lg min-w-6 text-center tabular-nums'; value.textContent = '0';
        var plus = document.createElement('button');
        plus.type = 'button'; plus.className = 'qty-plus w-8 h-8'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Increase quantity');
        qtyGroup.append(minus, value, plus);
        priceAndStock.append(price, available);
        row.append(priceAndStock, qtyGroup);
        info.append(title, row);
        card.append(imageFrame, info);
        applyProductLedColor(card, imageFrame, product.ledColor);
        grid.appendChild(card);
        return card;
      }

      function applyProduct(product) {
        var name = String(product.name || '').trim();
        var category = String(product.category || 'Namkeen').toLowerCase();
        var section = document.querySelector('.category-section[data-category="' + category + '"]');
        if (!name || !section) return;
        var card = Array.prototype.find.call(section.querySelectorAll('.stock-card'), function (item) {
          return (item.getAttribute('data-product-name') || '').toLowerCase() === name.toLowerCase();
        });
        var created = false;
        if (!card) { card = makeProductCard(product, section); created = true; }
        if (!card) return;
        var maxStock = Math.max(0, (parseInt(product.stock, 10) || 0) - (parseInt(stockDeductions[name], 10) || 0));
        card.setAttribute('data-stock', String(maxStock));
        var title = card.querySelector('h2');
        if (title) title.textContent = name;
        var price = card.querySelector('.product-price') || card.querySelector('.text-dark-primary');
        if (price) {
          price.classList.add('product-price', 'text-dark-primary');
          price.classList.remove('text-dark-on-surface-variant');
        }
        if (price) { price.classList.add('product-price'); price.textContent = '₹' + (Number(product.price) || 0); }
        var value = card.querySelector('.qty-value');
        var qty = value ? Math.min(maxStock, Math.max(0, parseInt(Object.prototype.hasOwnProperty.call(savedBag, name) ? savedBag[name] : value.textContent, 10) || 0)) : 0;
        if (value) value.textContent = String(qty);
        var available = card.querySelector('.stock-label');
        if (available) {
          available.textContent = maxStock > 0 ? 'Available - ' + (maxStock - qty) : 'Unavailable';
          available.classList.toggle('text-error', maxStock <= 0);
          if (maxStock > 0) available.classList.add('text-dark-on-surface-variant');
        }
        var minus = card.querySelector('.qty-minus');
        var plus = card.querySelector('.qty-plus');
        var qtyGroup = card.querySelector('[role="group"]');
        var valueEl = card.querySelector('.qty-value');
        var image = card.querySelector('img');
        var imageFrame = card.querySelector('.led-frame');
        if (product.image && imageFrame) {
          if (!image) {
            imageFrame.innerHTML = '';
            image = document.createElement('img');
            image.className = 'w-full h-full object-cover rounded-sm';
            imageFrame.appendChild(image);
          }
          if (image.getAttribute('src') !== product.image) image.src = product.image;
          image.alt = name;
        }
        if (product.ledColor) applyProductLedColor(card, imageFrame, product.ledColor);
        card.classList.toggle('opacity-50', maxStock <= 0);
        if (maxStock > 0) card.removeAttribute('aria-disabled');
        else card.setAttribute('aria-disabled', 'true');
        if (qtyGroup) qtyGroup.classList.toggle('cursor-not-allowed', maxStock <= 0);
        [minus, plus].forEach(function (button) {
          if (!button) return;
          button.classList.toggle('cursor-not-allowed', maxStock <= 0);
          button.classList.toggle('text-dark-on-surface-variant', maxStock <= 0);
          button.classList.toggle('text-dark-on-surface', maxStock > 0);
          if (button.classList.contains('qty-plus')) {
            button.classList.toggle('bg-dark-surface-container-high', maxStock > 0);
            button.classList.toggle('bg-dark-surface-container', maxStock <= 0);
          }
        });
        if (valueEl) {
          valueEl.classList.toggle('text-dark-on-surface', maxStock > 0);
          valueEl.classList.toggle('text-dark-on-surface-variant', maxStock <= 0);
        }
        if (image && !image.dataset.fallbackBound) {
          image.addEventListener('error', function () {
            var frame = image.parentElement;
            if (!frame) return;
            image.remove();
            var icon = document.createElement('span');
            icon.className = 'material-symbols-outlined text-dark-primary text-headline-lg';
            icon.textContent = 'inventory_2';
            frame.classList.add('flex', 'items-center', 'justify-center');
            frame.appendChild(icon);
          }, { once: true });
          image.dataset.fallbackBound = 'true';
          if (image.complete && image.naturalWidth === 0) image.dispatchEvent(new Event('error'));
        }
        function sync() {
          var current = value ? parseInt(value.textContent, 10) || 0 : 0;
          if (available) available.textContent = maxStock > 0 ? 'Available - ' + (maxStock - current) : 'Unavailable';
          if (minus) minus.disabled = current <= 0;
          if (plus) plus.disabled = current >= maxStock;
        }
        if (created && !card.dataset.publishControlsBound) {
          if (minus) minus.addEventListener('click', function () { if ((parseInt(value.textContent, 10) || 0) > 0) { value.textContent = String((parseInt(value.textContent, 10) || 0) - 1); sync(); refreshBagCount(); } });
          if (plus) plus.addEventListener('click', function () { if ((parseInt(value.textContent, 10) || 0) < maxStock) { value.textContent = String((parseInt(value.textContent, 10) || 0) + 1); sync(); refreshBagCount(); } });
          card.dataset.publishControlsBound = 'true';
        }
        sync();
      }

      function reorderOutOfStock() {
        var sections = Array.prototype.slice.call(document.querySelectorAll('.category-section'));
        if (!sections.length) return;
        var parent = sections[0].parentNode;
        var outOfStockSections = [];
        sections.forEach(function (section) {
          var grid = section.querySelector('.grid');
          var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('.stock-card')) : [];
          var hasInStock = false;
          var outOfStockCards = [];
          cards.forEach(function (card) {
            var stock = parseInt(card.getAttribute('data-stock') || '0', 10) || 0;
            if (stock > 0) hasInStock = true;
            else outOfStockCards.push(card);
          });
          outOfStockCards.forEach(function (card) { grid.appendChild(card); });
          if (!hasInStock) outOfStockSections.push(section);
        });
        if (parent) {
          outOfStockSections.forEach(function (section) { parent.appendChild(section); });
        }
      }

      inventory.forEach(applyProduct);
      reorderOutOfStock();
      var searchInput = document.getElementById('stock-search-input');
      if (searchInput) searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      refreshBagCount();
    })();
