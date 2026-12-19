import React, { useEffect } from 'react';
import '../../history.css';
import '../../shared-header.css';

export default function OrdersPage() {
  useEffect(() => { import('../../page-runtime.js').then(({ initializePage }) => initializePage()); }, []);
  return <>
<div className="history-page">
<header className="history-header">
<a className="brand" href="index.html" aria-label="MUNCHbox home">
<span className="brand-mark">M</span><span className="brand-wordmark"><strong>MUNCH</strong><span>BOX</span><small>HOSTEL SNACKS. DELIVERED.</small></span>
</a>
<nav className="main-taskbar" aria-label="Primary navigation">
<a href="index.html"><span className="material-symbols-outlined" aria-hidden="true">home</span>Home</a><a href="stock.html"><span className="material-symbols-outlined" aria-hidden="true">inventory_2</span>Stocks</a>
<a href="cart.html"><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span>Bag <span id="history-bag-count" className="bag-count">0</span></a>
<a className="active" href="history.html" aria-current="page"><span className="material-symbols-outlined" aria-hidden="true">receipt_long</span>Orders</a>
</nav>
</header>
<main id="top" className="history-main">
<div className="page-heading">
<div className="eyebrow"><span className="live-dot"></span> ORDER TIMELINE</div>
<h1>Your orders</h1>
<p>See each snack in your orders and follow its delivery status.</p>
</div>
<div className="history-controls" aria-label="Order history actions">
<button id="history-clear-btn" type="button" className="history-clear-btn">Remove records</button>
<div id="history-undo-banner" className="history-undo-banner" role="status" aria-live="polite" hidden={true}>
<span id="history-undo-text">Records removed.</span>
<button id="history-undo-btn" type="button" className="history-undo-btn">Undo (10s)</button>
</div>
</div>
<section id="history-list" className="history-list" aria-label="Your orders"></section>
<section id="history-empty" className="empty-panel neon-panel" hidden={true}>
<span className="material-symbols-outlined" aria-hidden="true">receipt_long</span>
<h2>No orders yet</h2>
<p>Your confirmed orders and delivery updates will appear here.</p>
<a className="primary-link" href="stock.html">Explore snacks</a>
</section>
</main>
<section aria-label="Brand highlights" className="relative z-10 border-t border-b border-dark-outline-variant bg-dark-surface-container-lowest overflow-hidden py-gutter-md">
<div className="animate-marquee flex items-center whitespace-nowrap w-max">
<div className="flex items-center gap-gutter-xl pr-gutter-xl"><span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">GOOD SNACKS</span><span className="font-label text-label-sm text-dark-secondary" aria-hidden="true">*</span><span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">GREAT MOMENTS</span><span className="font-label text-label-sm text-dark-secondary" aria-hidden="true">*</span><span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">ZERO BORING BREAKS</span><span className="font-label text-label-sm text-dark-secondary" aria-hidden="true">*</span><span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">YOUR CRAVINGS. OUR COMMAND.</span><span className="font-label text-label-sm text-dark-secondary" aria-hidden="true">*</span></div>
<div className="flex items-center gap-gutter-xl pr-gutter-xl" aria-hidden="true"><span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">GOOD SNACKS</span><span className="font-label text-label-sm text-dark-secondary">*</span><span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">GREAT MOMENTS</span><span className="font-label text-label-sm text-dark-secondary">*</span><span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">ZERO BORING BREAKS</span><span className="font-label text-label-sm text-dark-secondary">*</span><span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">YOUR CRAVINGS. OUR COMMAND.</span><span className="font-label text-label-sm text-dark-secondary">*</span></div>
</div>
</section>
<footer className="relative z-10 bg-dark-surface-container-lowest">
<div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm"><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">MUNCHBOX</span><a href="admin-login.html" aria-label="Admin settings" className="admin-settings-btn inline-flex items-center justify-center w-7 h-7 rounded-full text-dark-on-surface-variant hover:text-dark-primary hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary"><span className="admin-settings-icon material-symbols-outlined text-body-md transition-transform duration-300 ease-out" aria-hidden="true">settings</span></a></div>
<span id="history-datetime" data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant tabular-nums"></span>
</div>
</footer>
</div>


</>;
}
