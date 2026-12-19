(function () {
      function updateAdminBagCount() {
        var badge = document.getElementById('admin-bag-count');
        if (!badge) return;
        var cart = {};
        try { cart = JSON.parse(localStorage.getItem('munchboxCart') || '{}'); } catch (e) {}
        var total = 0;
        if (cart && typeof cart === 'object') Object.keys(cart).forEach(function (name) { total += parseInt(cart[name], 10) || 0; });
        badge.textContent = String(total);
      }
      updateAdminBagCount();
      window.addEventListener('storage', function (event) { if (event.key === 'munchboxCart') updateAdminBagCount(); });
      var logoutBtn = document.getElementById('admin-logout-btn');
      if (logoutBtn) logoutBtn.addEventListener('click', function () {
        fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' })
          .finally(function () { window.location.replace('/admin-login.html'); });
      });

      var footerDt = document.getElementById('footer-datetime');
      if (footerDt) {
        var now = new Date();
        var dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        var timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        footerDt.textContent = dateStr + ' · ' + timeStr;
      }

      var previewBox = document.getElementById('upload-led-preview');
      var previewImg = document.getElementById('upload-preview-img');
      var ledLabel = document.getElementById('detected-led-label');
      var fileInput = document.getElementById('snack-image-input');
      var currentLedRgb = { r: 59, g: 130, b: 246 };
      var manualLedSelection = false;
      var uploadedProductImage = '';
      var imageProcessing = false;
      var imageUploadError = false;

      function applyLedColor(rgb, targetEls) {
        currentLedRgb = rgb;
        targetEls.forEach(function (el) {
          if (!el) return;
          el.style.borderColor = 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.72)';
          el.style.boxShadow = '0 0 14px rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.28), inset 0 0 12px rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.14)';
        });
      }

      function applyDominantLed(imgEl, targetEls) {
        if (manualLedSelection) return;
        try {
          var canvas = document.createElement('canvas');
          canvas.width = 16;
          canvas.height = 16;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(imgEl, 0, 0, 16, 16);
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
            applyLedColor({
              r: Math.round(r / count),
              g: Math.round(g / count),
              b: Math.round(b / count)
            }, targetEls);
            if (ledLabel) ledLabel.textContent = 'LED: AUTO-MATCH';
          }
        } catch (e) {}
      }

      if (previewImg) {
        previewImg.addEventListener('load', function () {
          applyDominantLed(previewImg, [previewBox]);
        });
        if (previewImg.complete) applyDominantLed(previewImg, [previewBox]);
      }

      if (fileInput && previewImg) {
        fileInput.addEventListener('change', function () {
          var file = fileInput.files && fileInput.files[0];
          if (!file) return;
          var formStatus = document.getElementById('snack-form-status');
          var publishButton = document.getElementById('publish-snack-btn');
          if (file.size > 10 * 1024 * 1024) {
            if (formStatus) formStatus.textContent = 'Choose an image smaller than 10 MB.';
            fileInput.value = '';
            return;
          }
          imageProcessing = true;
          imageUploadError = false;
          uploadedProductImage = '';
          if (publishButton) publishButton.disabled = true;
          if (formStatus) formStatus.textContent = 'Preparing image...';
          var reader = new FileReader();
          reader.onload = function (ev) {
            var source = String(ev.target.result || '');
            previewImg.src = source;
            compressProductImage(source).then(function (imageData) {
              uploadedProductImage = imageData;
              imageProcessing = false;
              if (publishButton) publishButton.disabled = false;
              if (formStatus) formStatus.textContent = 'Image ready.';
            }).catch(function () {
              imageProcessing = false;
              imageUploadError = true;
              if (publishButton) publishButton.disabled = false;
              if (formStatus) formStatus.textContent = 'Could not prepare this image. Choose a smaller image and try again.';
            });
          };
          reader.onerror = function () {
            imageProcessing = false;
            imageUploadError = true;
            if (publishButton) publishButton.disabled = false;
            if (formStatus) formStatus.textContent = 'Could not read this image. Choose another file.';
          };
          reader.readAsDataURL(file);
        });
      }

      function compressProductImage(source) {
        return new Promise(function (resolve, reject) {
          var image = new Image();
          image.onload = function () {
            var maxDimension = 384;
            var scale = Math.min(1, maxDimension / image.naturalWidth, maxDimension / image.naturalHeight);
            var canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            var context = canvas.getContext('2d');
            if (!context) { reject(new Error('Image processing is unavailable.')); return; }
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            var quality = 0.78;
            var imageData = canvas.toDataURL('image/jpeg', quality);
            while (imageData.length > 40000 && quality > 0.48) {
              quality -= 0.1;
              imageData = canvas.toDataURL('image/jpeg', quality);
            }
            if (imageData.length > 40000) { reject(new Error('Image is too large after compression.')); return; }
            resolve(imageData);
          };
          image.onerror = function () { reject(new Error('Image could not be decoded.')); };
          image.src = source;
        });
      }

      document.querySelectorAll('.led-color-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = (btn.getAttribute('data-color') || '').split(',').map(Number);
          if (parts.length !== 3 || parts.some(function (value) { return !Number.isFinite(value); })) return;
          manualLedSelection = true;
          applyLedColor({ r: parts[0], g: parts[1], b: parts[2] }, [previewBox]);
          document.querySelectorAll('.led-color-btn').forEach(function (colorBtn) {
            colorBtn.setAttribute('aria-pressed', colorBtn === btn ? 'true' : 'false');
          });
          if (ledLabel) ledLabel.textContent = 'LED: ' + btn.textContent.trim().toUpperCase();
        });
      });

      function bindInventoryCard(card) {
        var minus = card.querySelector('.inv-minus');
        var plus = card.querySelector('.inv-plus');
        var valEl = card.querySelector('.inv-val');
        var statusEl = card.querySelector('.inv-status-label');

        function sync() {
          var cur = parseInt(valEl.value, 10) || 0;
          minus.disabled = cur <= 0;
          if (cur <= 0) {
            statusEl.textContent = 'UNAVAILABLE';
            statusEl.className = 'inv-status-label font-label text-label-sm uppercase text-error tabular-nums';
            card.classList.add('opacity-60');
          } else {
            statusEl.textContent = 'AVAILABLE - ' + cur;
            statusEl.className = 'inv-status-label font-label text-label-sm uppercase text-success tabular-nums';
            card.classList.remove('opacity-60');
          }
        }
        sync();
        minus.addEventListener('click', function () {
          var cur = parseInt(valEl.value, 10) || 0;
          if (cur > 0) { valEl.value = String(cur - 1); sync(); }
        });
        plus.addEventListener('click', function () {
          var cur = parseInt(valEl.value, 10) || 0;
          valEl.value = String(cur + 1);
          sync();
        });
        valEl.addEventListener('input', sync);
      }

      document.querySelectorAll('.inv-card').forEach(bindInventoryCard);

      var publishBtn = document.getElementById('publish-snack-btn');
      var invGrid = document.getElementById('inventory-grid');
      var stockCountEl = document.getElementById('admin-stock-count');
      var inventoryPublishBtn = document.getElementById('publish-inventory-btn');
      var inventoryPublishStatus = document.getElementById('inventory-publish-status');

      function parseLedRgb(value) {
        if (!value || typeof value !== 'string') return null;
        var parts = value.split(',').map(Number);
        if (parts.length !== 3 || parts.some(function (n) { return !Number.isFinite(n) || n < 0 || n > 255; })) return null;
        return { r: Math.round(parts[0]), g: Math.round(parts[1]), b: Math.round(parts[2]) };
      }

      function applyCardLed(card, rgbStr) {
        var rgb = parseLedRgb(rgbStr);
        if (!rgb || !card) return;
        var border = 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.72)';
        var glow = '0 0 14px rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.28), inset 0 0 12px rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.14)';
        card.style.borderColor = border;
        card.style.boxShadow = glow;
        var frame = card.querySelector('.inv-image-frame');
        if (frame) {
          frame.style.borderColor = border;
          frame.style.boxShadow = '0 0 14px rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0.28)';
        }
      }

      function makeInventoryCard(product) {
        var card = document.createElement('article');
        card.className = 'inv-card led-frame bg-dark-surface-container-lowest rounded-sm p-gutter-md flex flex-col gap-gutter-md';
        card.dataset.productName = product.name;
        card.dataset.category = product.category;
        card.dataset.price = String(product.price);
        card.dataset.stock = String(product.stock);
        card.dataset.image = product.image || '';
        card.dataset.ledColor = product.ledColor || '';
        card.innerHTML = '<div class="flex items-center gap-gutter-md"><div class="inv-image-frame led-frame w-16 h-16 shrink-0 rounded-md overflow-hidden bg-dark-surface-container p-gutter-xs flex items-center justify-center"></div><div class="flex-1 flex flex-col gap-gutter-xs min-w-0"><span class="inv-category font-label text-label-sm uppercase text-dark-on-surface-variant"></span><h3 class="inv-name font-headline text-headline-md text-dark-on-surface truncate"></h3></div><button type="button" class="inv-edit-btn shrink-0 px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container border border-dark-outline-variant font-label text-label-sm uppercase text-dark-primary">Edit</button><button type="button" class="inv-delete-btn shrink-0 px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container border border-dark-outline-variant font-label text-label-sm uppercase text-error">Delete</button></div><label class="flex items-center justify-between gap-gutter-sm font-label text-label-sm uppercase text-dark-on-surface-variant">Price (₹)<input class="inv-price-input" type="number" min="1" step="1" aria-label="Product price"></label><div class="flex items-center justify-between pt-gutter-sm border-t border-dark-outline-variant"><span class="inv-status-label font-label text-label-sm uppercase text-success tabular-nums"></span><div class="flex items-center gap-gutter-xs bg-dark-surface-container border border-dark-outline-variant rounded-sm p-gutter-xs"><button type="button" class="inv-minus w-8 h-8" aria-label="Decrease stock">−</button><input class="inv-val" type="number" min="0" step="1" aria-label="Stock quantity"><button type="button" class="inv-plus w-8 h-8" aria-label="Increase stock">+</button></div></div>';
        card.querySelector('.inv-category').textContent = product.category.toUpperCase();
        card.querySelector('.inv-name').textContent = product.name;
        card.querySelector('.inv-price-input').value = String(product.price);
        card.querySelector('.inv-val').value = String(product.stock);
        var imageFrame = card.querySelector('.inv-image-frame');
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
        invGrid.appendChild(card);
        applyCardLed(card, product.ledColor);
        bindInventoryCard(card);
        return card;
      }

      try {
        var publishedInventory = JSON.parse(localStorage.getItem('munchboxPublishedInventory') || '[]');
        publishedInventory.forEach(function (product) {
          var card = Array.prototype.find.call(invGrid.querySelectorAll('.inv-card'), function (item) {
            return item.dataset.productName === product.name || item.querySelector('h3')?.textContent.trim() === product.name;
          });
          if (!card) card = makeInventoryCard(product);
          card.dataset.productName = product.name;
          card.dataset.category = product.category;
          card.dataset.price = String(product.price);
          card.querySelector('.inv-price-input').value = String(product.price);
          card.querySelector('.inv-val').value = String(product.stock);
          var inventoryStatus = card.querySelector('.inv-status-label');
          if (inventoryStatus) { inventoryStatus.textContent = product.stock > 0 ? 'AVAILABLE - ' + product.stock : 'UNAVAILABLE'; inventoryStatus.className = 'inv-status-label font-label text-label-sm uppercase ' + (product.stock > 0 ? 'text-success' : 'text-error') + ' tabular-nums'; }
          var categoryLabel = card.querySelector('.inv-category') || card.querySelector('div.flex-1 span');
          if (categoryLabel) categoryLabel.textContent = product.category.toUpperCase();
          
        });
      } catch (e) {}
      try {
        var consumedStock = JSON.parse(localStorage.getItem('munchboxStockDeductions') || '{}');
        if (consumedStock && typeof consumedStock === 'object' && !Array.isArray(consumedStock)) {
          invGrid.querySelectorAll('.inv-card').forEach(function (card) {
            var name = card.dataset.productName || (card.querySelector('h3') && card.querySelector('h3').textContent.trim()) || '';
            var amount = parseInt(consumedStock[name], 10) || 0;
            if (!amount) return;
            var value = card.querySelector('.inv-val');
            var stock = Math.max(0, (parseInt(value && value.value, 10) || 0) - amount);
            if (value) value.value = String(stock);
            var status = card.querySelector('.inv-status-label');
            if (status) {
              status.textContent = stock > 0 ? 'AVAILABLE - ' + stock : 'UNAVAILABLE';
              status.className = 'inv-status-label font-label text-label-sm uppercase ' + (stock > 0 ? 'text-success' : 'text-error') + ' tabular-nums';
            }
          });
        }
      } catch (e) {}
      if (stockCountEl) stockCountEl.textContent = invGrid.querySelectorAll('.inv-card').length + ' ITEMS';

      if (inventoryPublishBtn) inventoryPublishBtn.addEventListener('click', function () {
        var cards = Array.prototype.slice.call(invGrid.querySelectorAll('.inv-card'));
        var invalidCard = cards.find(function (card) {
          var priceValue = card.querySelector('.inv-price-input').value.trim();
          var stockValue = card.querySelector('.inv-val').value.trim();
          var price = Number(priceValue);
          var stock = Number(stockValue);
          return !priceValue || !Number.isInteger(price) || price < 1 || !stockValue || !Number.isInteger(stock) || stock < 0;
        });
        if (invalidCard) {
          if (inventoryPublishStatus) inventoryPublishStatus.textContent = 'Enter a whole price greater than 0 and a whole stock quantity of 0 or more.';
          var invalidInput = invalidCard.querySelector('.inv-price-input');
          if (Number(invalidInput.value) < 1 || !Number.isInteger(Number(invalidInput.value))) invalidInput.focus();
          else invalidCard.querySelector('.inv-val').focus();
          return;
        }
        var products = cards.map(function (card) {
          var name = card.dataset.productName || (card.querySelector('h3') && card.querySelector('h3').textContent.trim()) || '';
          var category = card.dataset.category || (card.querySelector('.inv-category') && card.querySelector('.inv-category').textContent) || 'Namkeen';
          var price = Number(card.querySelector('.inv-price-input').value);
          var stock = Number(card.querySelector('.inv-val').value);
          return { name: name, category: category, price: price, stock: stock, image: card.dataset.image || null, ledColor: card.dataset.ledColor || null };
        });
        try {
          localStorage.setItem('munchboxPublishedInventory', JSON.stringify(products));
          localStorage.removeItem('munchboxStockDeductions');
          if (inventoryPublishStatus) inventoryPublishStatus.textContent = 'Inventory published to Stocks.';
          inventoryPublishBtn.textContent = 'Inventory Published';
          window.setTimeout(function () { inventoryPublishBtn.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">publish</span><span>Publish</span>'; }, 1800);
        } catch (e) {
          if (inventoryPublishStatus) inventoryPublishStatus.textContent = 'Could not publish inventory.';
        }
      });

      if (invGrid) {
        invGrid.addEventListener('click', async function (event) {
          var deleteBtn = event.target.closest('.inv-delete-btn');
          if (deleteBtn) {
            var deleteCard = deleteBtn.closest('.inv-card');
            if (!deleteCard) return;
            var productName = deleteCard.dataset.productName || deleteCard.querySelector('.inv-name')?.textContent.trim() || '';
            if (!productName) return;
            if (!window.confirm('Delete "' + productName + '" from inventory?')) return;
            deleteBtn.disabled = true;
            try {
              var res = await fetch('/api/admin/products', {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: productName })
              });
              var data = await res.json().catch(function () { return {}; });
              if (!res.ok && !(res.status === 404 && data.message === 'Product not found.')) throw new Error(data.message || 'Could not delete product.');
              deleteCard.remove();
              if (stockCountEl) stockCountEl.textContent = invGrid.querySelectorAll('.inv-card').length + ' ITEMS';
              try {
                var saved = JSON.parse(localStorage.getItem('munchboxPublishedInventory') || '[]');
                if (Array.isArray(saved)) {
                  localStorage.setItem('munchboxPublishedInventory', JSON.stringify(saved.filter(function (entry) {
                    return String(entry.name || '').toLowerCase() !== productName.toLowerCase();
                  })));
                }
              } catch (e) {}
              var activeNameInput = document.getElementById('snack-name-input');
              if (activeNameInput && activeNameInput.value.trim().toLowerCase() === productName.toLowerCase()) {
                activeNameInput.value = '';
                uploadedProductImage = '';
                imageUploadError = false;
                manualLedSelection = false;
                document.querySelectorAll('.led-color-btn').forEach(function (colorBtn) { colorBtn.setAttribute('aria-pressed', 'false'); });
                if (ledLabel) ledLabel.textContent = 'LED: AUTO-MATCH';
                if (publishBtn) {
                  var resetSpan = publishBtn.querySelector('[data-design-text-token="label-lg"]');
                  if (resetSpan) resetSpan.textContent = 'Publish Snack';
                }
                if (fileInput) fileInput.value = '';
                if (previewImg) previewImg.src = '/data/embedded-89d580ffb79fc6d3b322.png';
              }
              if (inventoryPublishStatus) inventoryPublishStatus.textContent = 'Deleted ' + productName + '.';
            } catch (err) {
              deleteBtn.disabled = false;
              if (inventoryPublishStatus) inventoryPublishStatus.textContent = err.message || 'Could not delete product.';
            }
            return;
          }
          var editBtn = event.target.closest('.inv-edit-btn');
          if (!editBtn) return;
          var card = editBtn.closest('.inv-card');
          if (!card) return;
          var nameInput = document.getElementById('snack-name-input');
          var catSelect = document.getElementById('snack-category-select');
          var priceInput = document.getElementById('snack-price-input');
          var stockInput = document.getElementById('snack-stock-input');
          var formStatus = document.getElementById('snack-form-status');
          if (nameInput) nameInput.value = card.dataset.productName || '';
          if (catSelect && card.dataset.category) catSelect.value = card.dataset.category;
          if (priceInput) priceInput.value = card.querySelector('.inv-price-input')?.value || card.dataset.price || '30';
          if (stockInput) stockInput.value = card.querySelector('.inv-val')?.value || card.dataset.stock || '0';
          uploadedProductImage = card.dataset.image || '';
          imageProcessing = false;
          imageUploadError = false;
          if (fileInput) fileInput.value = '';
          if (previewImg) previewImg.src = uploadedProductImage || '/data/embedded-89d580ffb79fc6d3b322.png';
          var rgb = parseLedRgb(card.dataset.ledColor);
          if (rgb) {
            manualLedSelection = true;
            applyLedColor(rgb, [previewBox]);
            var rgbKey = rgb.r + ',' + rgb.g + ',' + rgb.b;
            var matchedLabel = '';
            document.querySelectorAll('.led-color-btn').forEach(function (colorBtn) {
              var isMatch = colorBtn.getAttribute('data-color') === rgbKey;
              colorBtn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
              if (isMatch) matchedLabel = colorBtn.textContent.trim().toUpperCase();
            });
            if (ledLabel) ledLabel.textContent = matchedLabel ? 'LED: ' + matchedLabel : 'LED: CUSTOM';
          } else {
            manualLedSelection = false;
            document.querySelectorAll('.led-color-btn').forEach(function (colorBtn) { colorBtn.setAttribute('aria-pressed', 'false'); });
            if (ledLabel) ledLabel.textContent = 'LED: AUTO-MATCH';
          }
          if (publishBtn) {
            var labelSpan = publishBtn.querySelector('[data-design-text-token="label-lg"]');
            if (labelSpan) labelSpan.textContent = 'Update Snack';
          }
          if (formStatus) formStatus.textContent = 'Editing ' + (card.dataset.productName || 'snack') + '.';
          (previewBox || nameInput)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }

      if (publishBtn && invGrid) {
        publishBtn.addEventListener('click', function () {
          var nameInput = document.getElementById('snack-name-input');
          var catSelect = document.getElementById('snack-category-select');
          var priceInput = document.getElementById('snack-price-input');
          var stockInput = document.getElementById('snack-stock-input');
          var formStatus = document.getElementById('snack-form-status');
          if (imageProcessing) {
            if (formStatus) formStatus.textContent = 'Wait for the image to finish processing.';
            return;
          }
          if (imageUploadError) {
            if (formStatus) formStatus.textContent = 'Choose a different image before publishing this product.';
            return;
          }
          var name = nameInput ? nameInput.value.trim() : '';
          if (!name) {
            if (formStatus) formStatus.textContent = 'Enter a product name.';
            if (nameInput) nameInput.focus();
            return;
          }
          var cat = (catSelect && catSelect.value.toUpperCase()) || 'NAMKEEN';
          var price = Number(priceInput && priceInput.value);
          var stock = Number(stockInput && stockInput.value);
          if (!priceInput.value.trim() || !Number.isInteger(price) || price < 1) {
            if (formStatus) formStatus.textContent = 'Enter a whole price greater than 0.';
            priceInput.focus();
            return;
          }
          if (!stockInput.value.trim() || !Number.isInteger(stock) || stock < 0) {
            if (formStatus) formStatus.textContent = 'Enter a whole stock quantity of 0 or more.';
            stockInput.focus();
            return;
          }
          if (formStatus) formStatus.textContent = '';
          var imgSrc = uploadedProductImage || '';
          var ledColorStr = currentLedRgb.r + ',' + currentLedRgb.g + ',' + currentLedRgb.b;
          var existingCard = Array.prototype.find.call(invGrid.querySelectorAll('.inv-card'), function (item) {
            return (item.dataset.productName || '').toLowerCase() === name.toLowerCase();
          });
          if (existingCard) {
            existingCard.dataset.productName = name;
            existingCard.dataset.category = catSelect.value;
            existingCard.dataset.price = String(price);
            existingCard.dataset.stock = String(stock);
            existingCard.dataset.ledColor = ledColorStr;
            if (imgSrc) existingCard.dataset.image = imgSrc;
            applyCardLed(existingCard, ledColorStr);
            var existingCat = existingCard.querySelector('.inv-category');
            if (existingCat) existingCat.textContent = cat;
            var existingName = existingCard.querySelector('.inv-name') || existingCard.querySelector('h3');
            if (existingName) existingName.textContent = name;
            var existingPrice = existingCard.querySelector('.inv-price-input');
            if (existingPrice) existingPrice.value = String(price);
            var existingVal = existingCard.querySelector('.inv-val');
            if (existingVal) {
              existingVal.value = String(stock);
              existingVal.dispatchEvent(new Event('input'));
            }
            if (imgSrc) {
              var existingFrame = existingCard.querySelector('.inv-image-frame');
              if (existingFrame) {
                existingFrame.innerHTML = '';
                var updatedImg = document.createElement('img');
                updatedImg.src = imgSrc;
                updatedImg.alt = name;
                updatedImg.className = 'w-full h-full object-cover rounded-sm';
                existingFrame.appendChild(updatedImg);
              }
            }
            if (nameInput) nameInput.value = '';
            uploadedProductImage = '';
            imageUploadError = false;
            manualLedSelection = false;
            document.querySelectorAll('.led-color-btn').forEach(function (colorBtn) { colorBtn.setAttribute('aria-pressed', 'false'); });
            if (ledLabel) ledLabel.textContent = 'LED: AUTO-MATCH';
            var labelSpan = publishBtn.querySelector('[data-design-text-token="label-lg"]');
            if (labelSpan) labelSpan.textContent = 'Publish Snack';
            if (fileInput) fileInput.value = '';
            if (previewImg) previewImg.src = '/data/embedded-89d580ffb79fc6d3b322.png';
            if (inventoryPublishBtn) inventoryPublishBtn.click();
            return;
          }

          var card = document.createElement('article');
          card.setAttribute('data-stock', String(stock));
          card.dataset.productName = name;
          card.dataset.category = catSelect.value;
          card.dataset.price = String(price);
          card.dataset.image = uploadedProductImage;
          card.dataset.ledColor = ledColorStr;
          card.className = 'inv-card led-frame bg-dark-surface-container-lowest rounded-sm p-gutter-md flex flex-col gap-gutter-md';
          card.style.borderColor = 'rgba(' + currentLedRgb.r + ',' + currentLedRgb.g + ',' + currentLedRgb.b + ',0.72)';
          card.style.boxShadow = '0 0 14px rgba(' + currentLedRgb.r + ',' + currentLedRgb.g + ',' + currentLedRgb.b + ',0.28), inset 0 0 12px rgba(' + currentLedRgb.r + ',' + currentLedRgb.g + ',' + currentLedRgb.b + ',0.14)';
          card.innerHTML =
            '<div class="flex items-center gap-gutter-md">' +
              '<div class="inv-image-frame led-frame w-16 h-16 shrink-0 rounded-md overflow-hidden bg-dark-surface-container p-gutter-xs" style="border-color:rgba(' + currentLedRgb.r + ',' + currentLedRgb.g + ',' + currentLedRgb.b + ',0.72);box-shadow:0 0 14px rgba(' + currentLedRgb.r + ',' + currentLedRgb.g + ',' + currentLedRgb.b + ',0.28)">' +
                (imgSrc ? '<img src="' + imgSrc + '" alt="' + name + '" class="w-full h-full object-cover rounded-sm" />' : '<span class="material-symbols-outlined text-dark-primary">inventory_2</span>') +
              '</div>' +
              '<div class="flex-1 flex flex-col gap-gutter-xs min-w-0">' +
                '<span class="inv-category font-label text-label-sm uppercase text-dark-on-surface-variant">' + cat + '</span>' +
                '<h3 data-design-text-token="headline-md" class="font-headline text-headline-md text-dark-on-surface truncate">' + name + '</h3>' +
              '</div>' +
              '<button type="button" class="inv-edit-btn shrink-0 px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container border border-dark-outline-variant font-label text-label-sm uppercase text-dark-primary">Edit</button><button type="button" class="inv-delete-btn shrink-0 px-gutter-sm py-gutter-xs rounded-sm bg-dark-surface-container border border-dark-outline-variant font-label text-label-sm uppercase text-error">Delete</button>' +
            '</div>' +
            '<label class="flex items-center justify-between gap-gutter-sm font-label text-label-sm uppercase text-dark-on-surface-variant">Price (₹)<input class="inv-price-input" type="number" min="1" step="1" aria-label="Product price" value="' + price + '" /></label>' +
            '<div class="flex items-center justify-between pt-gutter-sm border-t border-dark-outline-variant">' +
              '<span class="inv-status-label font-label text-label-sm uppercase text-success tabular-nums" data-design-text-token="label-sm">AVAILABLE - ' + stock + '</span>' +
              '<div class="flex items-center gap-gutter-sm bg-dark-surface-container border border-dark-outline-variant rounded-sm p-gutter-xs">' +
                '<button type="button" class="inv-minus w-8 h-8 inline-flex items-center justify-center rounded-sm text-dark-on-surface" aria-label="Decrease stock"><span class="material-symbols-outlined text-title-md" aria-hidden="true">remove</span></button>' +
                '<input class="inv-val" type="number" min="0" step="1" aria-label="Stock quantity" value="' + stock + '" />' +
                '<button type="button" class="inv-plus w-8 h-8 inline-flex items-center justify-center rounded-sm bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface" aria-label="Increase stock"><span class="material-symbols-outlined text-title-md" aria-hidden="true">add</span></button>' +
              '</div>' +
            '</div>';

          invGrid.prepend(card);
          bindInventoryCard(card);
          if (stockCountEl) stockCountEl.textContent = invGrid.querySelectorAll('.inv-card').length + ' ITEMS';
          if (nameInput) nameInput.value = '';
          uploadedProductImage = '';
          imageUploadError = false;
          manualLedSelection = false;
          document.querySelectorAll('.led-color-btn').forEach(function (colorBtn) { colorBtn.setAttribute('aria-pressed', 'false'); });
          if (ledLabel) ledLabel.textContent = 'LED: AUTO-MATCH';
          var newLabelSpan = publishBtn.querySelector('[data-design-text-token="label-lg"]');
          if (newLabelSpan) newLabelSpan.textContent = 'Publish Snack';
          if (fileInput) fileInput.value = '';
          if (previewImg) previewImg.src = '/data/embedded-89d580ffb79fc6d3b322.png';
          if (inventoryPublishBtn) inventoryPublishBtn.click();
        });
      }

      var ordersOpen = true;
      var deliveryOn = true;
      var restartTime = '10:30 PM';
      var roomNumber = '';
      var ordersRestartTime = '10:30 PM';
      var liveBadge = document.getElementById('admin-live-badge');
      var restartWrap = document.getElementById('delivery-restart-wrap');
      var restartInput = document.getElementById('delivery-restart-time');
      var restartPreviewTag = document.getElementById('restart-preview-tag');
      var roomInput = document.getElementById('delivery-room-number');
      var deliveryBox = document.getElementById('delivery-settings-box');
      var ordersRestartWrap = document.getElementById('orders-restart-wrap');
      var ordersRestartInput = document.getElementById('orders-restart-time');
      var ordersRestartPreview = document.getElementById('orders-restart-preview');

      try {
        var savedState = JSON.parse(localStorage.getItem('munchboxAdminState') || '{}');
        if (typeof savedState.ordersAvailable === 'boolean') ordersOpen = savedState.ordersAvailable;
        if (typeof savedState.deliveryAvailable === 'boolean') deliveryOn = savedState.deliveryAvailable;
        if (savedState.restartTime) restartTime = savedState.restartTime;
        if (savedState.roomNumber) roomNumber = savedState.roomNumber;
        if (savedState.ordersRestartTime) ordersRestartTime = savedState.ordersRestartTime;
      } catch (e) {}
      if (restartInput) restartInput.value = restartTime;
      if (roomInput) roomInput.value = roomNumber;
      if (ordersRestartInput) ordersRestartInput.value = ordersRestartTime;

      function saveAdminState() {
        try {
          localStorage.setItem('munchboxAdminState', JSON.stringify({
            ordersAvailable: ordersOpen,
            deliveryAvailable: deliveryOn,
            restartTime: restartTime,
            roomNumber: roomNumber,
            ordersRestartTime: ordersRestartTime
          }));
        } catch (e) {}
      }

      function syncToggleStyles() {
        if (deliveryBox) {
          deliveryBox.classList.toggle('delivery-box-disabled', !ordersOpen);
          deliveryBox.setAttribute('aria-disabled', ordersOpen ? 'false' : 'true');
          deliveryBox.querySelectorAll('button, input').forEach(function (control) {
            control.disabled = !ordersOpen;
          });
        }
        document.querySelectorAll('.orders-toggle-btn').forEach(function (btn) {
          btn.className = btn.getAttribute('data-orders') === (ordersOpen ? 'open' : 'closed')
            ? 'orders-toggle-btn px-gutter-sm py-gutter-sm rounded-sm bg-dark-primary text-dark-on-primary'
            : 'orders-toggle-btn px-gutter-sm py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant';
        });
        document.querySelectorAll('.delivery-toggle-btn').forEach(function (btn) {
          btn.disabled = !ordersOpen;
          btn.setAttribute('aria-disabled', ordersOpen ? 'false' : 'true');
          var disabledStyle = ordersOpen ? '' : ' opacity-50 cursor-not-allowed';
          btn.className = btn.getAttribute('data-delivery') === (deliveryOn ? 'on' : 'off')
            ? 'delivery-toggle-btn px-gutter-sm py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface'
            : 'delivery-toggle-btn px-gutter-sm py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant';
          btn.className += disabledStyle;
        });
      }

      function syncLiveBadge() {
        if (restartWrap) restartWrap.hidden = deliveryOn;
        if (ordersRestartWrap) ordersRestartWrap.hidden = ordersOpen;
        if (restartPreviewTag) restartPreviewTag.textContent = 'RESUMES ' + (restartTime || 'Not set');
        if (ordersRestartPreview) ordersRestartPreview.textContent = 'RESUMES ' + (ordersRestartTime || 'Not set');
        if (liveBadge) {
          if (!ordersOpen) {
            liveBadge.textContent = 'ORDERS CLOSED';
            liveBadge.className = 'font-label text-label-sm uppercase text-error shrink-0';
          } else if (!deliveryOn) {
            liveBadge.textContent = 'PAUSED · ' + (restartTime || 'Not set');
            liveBadge.className = 'font-label text-label-sm uppercase text-warning shrink-0';
          } else {
            liveBadge.textContent = 'LIVE';
            liveBadge.className = 'font-label text-label-sm uppercase text-success shrink-0';
          }
        }
        saveAdminState();
      }

      document.querySelectorAll('.orders-toggle-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          ordersOpen = btn.getAttribute('data-orders') === 'open';
          syncToggleStyles();
          syncLiveBadge();
          if (!ordersOpen && ordersRestartInput) ordersRestartInput.focus();
        });
      });
      document.querySelectorAll('.delivery-toggle-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          deliveryOn = btn.getAttribute('data-delivery') === 'on';
          syncToggleStyles();
          syncLiveBadge();
          if (!deliveryOn && restartInput) restartInput.focus();
        });
      });
      if (restartInput) restartInput.addEventListener('input', function () {
        restartTime = restartInput.value.trim();
        syncLiveBadge();
      });
      if (roomInput) roomInput.addEventListener('input', function () {
        roomNumber = roomInput.value.trim();
        saveAdminState();
      });
      if (ordersRestartInput) ordersRestartInput.addEventListener('input', function () {
        ordersRestartTime = ordersRestartInput.value.trim();
        syncLiveBadge();
      });
      document.querySelectorAll('.restart-preset-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          restartTime = btn.getAttribute('data-time') || '10:30 PM';
          if (restartInput) restartInput.value = restartTime;
          syncLiveBadge();
        });
      });
      syncToggleStyles();
      syncLiveBadge();
      var orderCountEl = document.getElementById('admin-order-count');
      var ordersList = document.getElementById('admin-orders-list');
      function readOrderHistory() {
        try {
          var savedOrders = JSON.parse(localStorage.getItem('munchboxOrderHistory') || '[]');
          if (!Array.isArray(savedOrders)) return [];
          var startOfToday = new Date();
          startOfToday.setHours(0, 0, 0, 0);
          var cutoff = startOfToday.getTime();
          return savedOrders.filter(function (entry) {
            var created = new Date(entry && entry.createdAt).getTime();
            return Number.isFinite(created) && created >= cutoff;
          });
        } catch (e) { return []; }
      }
      function addOrderDetail(parent, label, value) {
        var row = document.createElement('div');
        row.className = 'admin-order-detail';
        var key = document.createElement('span');
        key.className = 'admin-order-detail-label';
        key.textContent = label;
        var content = document.createElement('span');
        content.className = 'admin-order-detail-value';
        content.textContent = value || 'Not provided';
        row.append(key, content);
        parent.appendChild(row);
      }
      function money(value) { return '₹' + (Number(value) || 0); }
      function formatOrderDate(value) {
        var date = new Date(value);
        return isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      }
      function renderOrders() {
        if (!ordersList) return;
        var orders = readOrderHistory().slice().reverse();
        ordersList.replaceChildren();
        var openCount = 0;
        orders.forEach(function (order, reverseIndex) {
          if (order.status !== 'Delivered') openCount++;
          var card = document.createElement('article');
          card.className = 'admin-order-card';
          var header = document.createElement('div');
          header.className = 'admin-order-card-header';
          var title = document.createElement('div');
          var orderId = document.createElement('strong');
          orderId.className = 'admin-order-id';
          orderId.textContent = order.id || ('ORDER ' + String(orders.length - reverseIndex).padStart(4, '0'));
          var date = document.createElement('span');
          date.className = 'admin-order-date';
          date.textContent = formatOrderDate(order.createdAt);
          title.append(orderId, date);
          var status = document.createElement('span');
          status.className = 'admin-order-status' + (order.status === 'Delivered' ? ' is-delivered' : '');
          status.textContent = order.status || 'Yet to be delivered';
          header.append(title, status);
          card.appendChild(header);

          var details = document.createElement('div');
          details.className = 'admin-order-details';
          addOrderDetail(details, 'Customer', order.customerName);
          addOrderDetail(details, 'Campus', order.campus);
          addOrderDetail(details, 'Block', order.block);
          addOrderDetail(details, 'Floor', order.floor ? String(order.floor) : '');
          addOrderDetail(details, 'Room number', order.roomNumber);
          addOrderDetail(details, 'Delivery area', order.wing);
          addOrderDetail(details, 'Payment', order.payment);
          card.appendChild(details);

          var itemsHeading = document.createElement('h3');
          itemsHeading.className = 'admin-order-items-heading';
          itemsHeading.textContent = 'Snacks ordered';
          card.appendChild(itemsHeading);
          var items = document.createElement('div');
          items.className = 'admin-order-items';
          (Array.isArray(order.items) ? order.items : []).forEach(function (product) {
            var row = document.createElement('div');
            row.className = 'admin-order-item';
            var name = document.createElement('span');
            name.className = 'admin-order-item-name';
            name.textContent = product.name || 'Snack';
            var qty = parseInt(product.quantity, 10) || 0;
            var unit = document.createElement('span');
            unit.className = 'admin-order-item-qty';
            unit.textContent = qty + ' × ' + money(product.price) + ' each';
            var subtotal = document.createElement('strong');
            subtotal.className = 'admin-order-item-total';
            subtotal.textContent = money(qty * (Number(product.price) || 0));
            row.append(name, unit, subtotal);
            items.appendChild(row);
          });
          if (!items.childElementCount) {
            var noItems = document.createElement('p');
            noItems.className = 'admin-order-empty-items';
            noItems.textContent = 'Snack details are not available for this order.';
            items.appendChild(noItems);
          }
          card.appendChild(items);

          var footer = document.createElement('div');
          footer.className = 'admin-order-card-footer';
          var total = document.createElement('strong');
          total.className = 'admin-order-total';
          total.textContent = 'Total ' + money(order.total);
          footer.appendChild(total);
          if (order.status !== 'Delivered') {
            var delivered = document.createElement('button');
            delivered.type = 'button';
            delivered.className = 'mark-delivered-btn';
            delivered.dataset.orderId = order.id || '';
            delivered.dataset.orderIndex = String(orders.length - reverseIndex - 1);
            delivered.textContent = 'Mark delivered';
            footer.appendChild(delivered);
          }
          card.appendChild(footer);
          ordersList.appendChild(card);
        });
        if (!orders.length) {
          var emptyMessage = document.createElement('p');
          emptyMessage.className = 'admin-orders-empty';
          emptyMessage.textContent = 'No incoming orders yet.';
          ordersList.appendChild(emptyMessage);
        }
        if (orderCountEl) orderCountEl.textContent = openCount + ' OPEN';
      }
      if (ordersList) {
        ordersList.addEventListener('click', function (event) {
          var button = event.target.closest('.mark-delivered-btn');
          if (!button) return;
          var orderHistory = readOrderHistory();
          var order = orderHistory.find(function (entry) { return entry.id === button.dataset.orderId; });
          if (!order && button.dataset.orderIndex !== undefined) order = orderHistory[parseInt(button.dataset.orderIndex, 10)];
          if (!order) return;
          order.status = 'Delivered';
          order.deliveredAt = new Date().toISOString();
          try { localStorage.setItem('munchboxOrderHistory', JSON.stringify(orderHistory)); } catch (e) {}
          renderOrders();
        });
      }
      renderOrders();
      (function scheduleMidnightRefresh() {
        var now = new Date();
        var nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
        window.setTimeout(function () {
          renderOrders();
          scheduleMidnightRefresh();
        }, Math.max(1000, nextMidnight.getTime() - now.getTime()));
      })();
      window.addEventListener('storage', function (event) {
        if (event.key === 'munchboxOrderHistory') renderOrders();
      });
      window.addEventListener('munchbox:admin-data-updated', renderOrders);
    })();
