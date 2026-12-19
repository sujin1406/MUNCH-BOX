(function () {
  var params = new URLSearchParams(window.location.search);
  var name = params.get('name') || '';
  var category = params.get('category') || '';
  var price = Number(params.get('price')) || 0;
  var stockFromLink = params.has('stock') ? Math.max(0, parseInt(params.get('stock'), 10) || 0) : null;
  var imageUrl = params.get('image') || '';
  var inventory = [];
  var cart = {};
  try { inventory = JSON.parse(localStorage.getItem('munchboxPublishedInventory') || '[]'); } catch (e) {}
  try { cart = JSON.parse(localStorage.getItem('munchboxCart') || '{}'); } catch (e) {}
  if (!Array.isArray(inventory)) inventory = [];
  if (!cart || typeof cart !== 'object' || Array.isArray(cart)) cart = {};

  var published = inventory.find(function (product) { return String(product.name || '').toLowerCase() === name.toLowerCase(); });
  if (published) {
    category = published.category || category;
    price = Number(published.price) || price;
    stockFromLink = Math.max(0, parseInt(published.stock, 10) || 0);
    if (!imageUrl && published.image) imageUrl = published.image;
  }

  var descriptions = {
    'masala crunch sev': 'Crispy, savory sev with a lively masala kick. A satisfying pick for late-night study breaks.',
    'aloo bhujia classic': 'Golden potato bhujia with a classic savory crunch, made for a quick hostel-room snack.',
    'butter cream wafers': 'Light, crisp wafers layered with smooth butter cream for a sweet little break.',
    'mint lime cooler': 'A chilled mint and lime refresher with a bright citrus finish.',
    'dark roasted cocoa bar': 'A rich roasted cocoa bar for when the midnight sweet craving shows up.'
  };
  var description = descriptions[name.toLowerCase()] || (category ? 'A ' + category.toLowerCase() + ' pick for your next hostel break.' : 'Choose a snack from Stocks to see its details.');
  var titleEl = document.getElementById('item-name');
  var categoryEl = document.getElementById('item-category');
  var descriptionEl = document.getElementById('item-description');
  var priceEl = document.getElementById('item-price');
  var stockCapsule = document.getElementById('item-stock');
  var stockCount = document.getElementById('stock-count');
  var stockWord = document.getElementById('stock-word');
  var quantityValue = document.getElementById('quantity-value');
  var minusButton = document.getElementById('quantity-minus');
  var plusButton = document.getElementById('quantity-plus');
  var feedback = document.getElementById('item-feedback');
  var image = document.getElementById('item-image');
  var imageFallback = document.getElementById('item-image-fallback');
  var remaining = stockFromLink === null ? 0 : stockFromLink;
  var inBag = Math.min(remaining, Math.max(0, parseInt(cart[name], 10) || 0));
  var quantity = inBag;

  if (titleEl) titleEl.textContent = name || 'Choose a snack';
  if (categoryEl) categoryEl.textContent = category ? category.toUpperCase() : 'MUNCHBOX SNACKS';
  if (descriptionEl) descriptionEl.textContent = description;
  if (priceEl) priceEl.textContent = '₹' + price;
  if (image && imageUrl && /^(https?:|\/(?!\/)|data:image\/(?:jpeg|png|webp);base64,)/i.test(imageUrl)) {
    image.src = imageUrl;
    image.alt = name;
    image.hidden = false;
    image.addEventListener('load', function () { if (imageFallback) imageFallback.hidden = true; }, { once: true });
    image.addEventListener('error', function () { image.hidden = true; if (imageFallback) imageFallback.hidden = false; }, { once: true });
  }
  var artBox = document.getElementById('product-art');
  if (artBox && published && published.ledColor) {
    var parts = String(published.ledColor).split(',').map(Number);
    if (parts.length === 3 && parts.every(function (n) { return Number.isFinite(n) && n >= 0 && n <= 255; })) {
      var r = Math.round(parts[0]), g = Math.round(parts[1]), b = Math.round(parts[2]);
      artBox.style.borderColor = 'rgba(' + r + ',' + g + ',' + b + ',0.72)';
      artBox.style.boxShadow = '0 0 14px rgba(' + r + ',' + g + ',' + b + ',0.28), inset 0 0 12px rgba(' + r + ',' + g + ',' + b + ',0.14)';
    }
  }

  function totalCartCount() {
    return Object.keys(cart).reduce(function (total, key) { return total + (parseInt(cart[key], 10) || 0); }, 0);
  }
  function sync() {
    var available = Math.max(0, remaining - quantity);
    if (stockCount) stockCount.textContent = String(available);
    if (stockWord) stockWord.textContent = available > 0 ? 'AVAILABLE' : 'OUT OF STOCK';
    if (stockCapsule) {
      stockCapsule.classList.toggle('unavailable', available <= 0);
      stockCapsule.setAttribute('aria-label', available + ' items available');
    }
    if (quantityValue) quantityValue.textContent = String(quantity);
    if (minusButton) minusButton.disabled = quantity <= 0;
    if (plusButton) plusButton.disabled = quantity >= remaining;
    var badge = document.getElementById('bag-count');
    if (badge) badge.textContent = String(totalCartCount());
  }
  function saveCartQuantity(showRemoved) {
    if (quantity === 0) {
      delete cart[name];
    } else {
      cart[name] = quantity;
    }
    try {
      localStorage.setItem('munchboxCart', JSON.stringify(cart));
      var metadata = JSON.parse(localStorage.getItem('munchboxCartMeta') || '{}');
      if (quantity === 0) delete metadata[name];
      else metadata[name] = { category: category, price: price, stock: remaining, image: imageUrl };
      localStorage.setItem('munchboxCartMeta', JSON.stringify(metadata));
    } catch (e) {}
    inBag = quantity;
    if (feedback) {
      feedback.textContent = quantity === 0
        ? (showRemoved ? 'Removed from your bag.' : '')
        : quantity + (quantity === 1 ? ' item in your bag.' : ' items in your bag.');
    }
    sync();
  }
  if (inBag > 0 && feedback) {
    feedback.textContent = inBag + (inBag === 1 ? ' item in your bag.' : ' items in your bag.');
  }
  if (minusButton) minusButton.addEventListener('click', function () {
    if (quantity > 0) {
      quantity--;
      saveCartQuantity(true);
    }
  });
  if (plusButton) plusButton.addEventListener('click', function () {
    if (quantity < remaining) {
      quantity++;
      saveCartQuantity(false);
    }
  });

  var dateTime = document.getElementById('footer-datetime');
  function updateDateTime() {
    if (!dateTime) return;
    var now = new Date();
    dateTime.textContent = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }
  updateDateTime();
  window.setInterval(updateDateTime, 60000);
  sync();
})();
