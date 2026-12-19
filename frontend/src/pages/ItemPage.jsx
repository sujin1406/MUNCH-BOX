import React, { useEffect } from 'react';
import '../../item.css';
import '../../shared-header.css';

export default function ItemPage() {
  useEffect(() => { import('../../page-runtime.js').then(({ initializePage }) => initializePage()); }, []);
  return <>
<div className="item-page">
<header className="item-header">
<a className="brand" href="index.html" aria-label="MUNCHbox home">
<span className="brand-mark">M</span>
<span className="brand-wordmark"><strong>MUNCH</strong><span>BOX</span></span>
</a>
<nav className="item-nav" aria-label="Primary navigation">
<a href="index.html"><span className="material-symbols-outlined" aria-hidden="true">home</span>Home</a>
<a href="stock.html" className="active" aria-current="page"><span className="material-symbols-outlined" aria-hidden="true">inventory_2</span>Stocks</a>
<a href="cart.html" className="bag-link" aria-label="Open your bag">
<span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span><span>Bag</span><span className="bag-count" id="bag-count">0</span>
</a>
<a href="history.html"><span className="material-symbols-outlined" aria-hidden="true">receipt_long</span>Orders</a>
</nav>
</header>
<main id="top" className="item-main">
<a className="back-link" href="stock.html"><span className="material-symbols-outlined" aria-hidden="true">arrow_back</span> Back to stocks</a>
<article className="product-detail neon-box" aria-labelledby="item-name">
<div className="product-art led-frame" id="product-art">
<img id="item-image" alt="" hidden={true} />
<span id="item-image-fallback" className="material-symbols-outlined" aria-hidden="true">inventory_2</span>
<span className="art-caption">MUNCHBOX · SELECTED STOCK</span>
</div>
<section className="product-info">
<div className="eyebrow-row"><span id="item-category" className="eyebrow">SNACKS</span><span className="live-dot" aria-hidden="true"></span><span className="eyebrow">LIVE INVENTORY</span></div>
<h1 id="item-name">Loading snack…</h1>
<p id="item-description" className="description">A little something good for your next break.</p>
<div className="price-row"><span id="item-price" className="price">₹0</span><span className="price-note">PER ITEM</span></div>
<div className="stock-row">
<span className="stock-title">AVAILABLE STOCK</span>
<span id="item-stock" className="stock-capsule"><span className="stock-dot"></span><span id="stock-count">0</span><span id="stock-word">AVAILABLE</span></span>
</div>
<div className="purchase-row">
<div className="quantity-control" role="group" aria-label="Choose quantity">
<button id="quantity-minus" type="button" aria-label="Decrease quantity">−</button>
<output id="quantity-value" aria-live="polite">0</output>
<button id="quantity-plus" type="button" aria-label="Increase quantity">+</button>
</div>
</div>
<p id="item-feedback" className="feedback" role="status" aria-live="polite"></p>
<div className="detail-note"><span className="material-symbols-outlined" aria-hidden="true">nightlight</span><span>Midnight cravings, study-break rituals, little rewards.</span></div>
</section>
</article>
</main>
<footer className="item-footer">
<div><span className="footer-brand">MUNCHBOX</span><a href="admin-login.html" className="settings-link" aria-label="Admin settings"><span className="material-symbols-outlined" aria-hidden="true">settings</span></a></div>
<time id="footer-datetime"></time>
</footer>
</div>


</>;
}
