import React, { useEffect } from 'react';
import '../../admin.css';
import '../../shared-header.css';

export default function AdminPage() {
  useEffect(() => { import('../../page-runtime.js').then(({ initializePage }) => initializePage()); }, []);
  return <>
<div className="min-h-[884px] flex flex-col bg-dark-surface text-dark-on-surface relative overflow-x-clip" data-stitch-vh="min-h-[884px]===min-h-screen">

<div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-25" aria-hidden="true">
<svg className="animate-orbit-slow absolute -right-24 top-16 w-[380px] h-[380px] text-dark-outline-variant" viewBox="0 0 600 600" fill="none">
<circle cx="300" cy="300" r="260" stroke="currentColor" strokeWidth="1" stroke-dasharray="6 10"></circle>
<circle cx="300" cy="300" r="190" stroke="currentColor" strokeWidth="1"></circle>
<circle cx="300" cy="300" r="115" stroke="currentColor" strokeWidth="1" stroke-dasharray="2 8"></circle>
</svg>
</div>

<header className="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant">
<div className="admin-header-row px-gutter-lg py-gutter-md">
<a href="index.html" className="flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded-sm">
<div className="w-9 h-9 border border-dark-outline flex items-center justify-center -rotate-6 shrink-0">
<span data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface">M</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline">
<span data-design-text-token="title-md" className="font-headline text-title-md tracking-wide text-dark-on-surface uppercase">MUNCH</span>
<span data-design-text-token="title-md" className="font-title text-title-md tracking-wide text-dark-on-surface-variant uppercase">BOX</span>
</div>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">HOSTEL SNACKS. DELIVERED.</span>
</div>
</a>
<nav aria-label="Primary" className="admin-primary-nav">
<a href="index.html"><span className="material-symbols-outlined" aria-hidden="true">home</span>Home</a>
<a href="stock.html"><span className="material-symbols-outlined" aria-hidden="true">inventory_2</span>Stocks</a>
<a href="cart.html"><span className="material-symbols-outlined" aria-hidden="true">shopping_bag</span>Bag <span id="admin-bag-count" className="admin-bag-count">0</span></a>
<a href="history.html"><span className="material-symbols-outlined" aria-hidden="true">receipt_long</span>Orders</a>
</nav>
</div>
</header>

<main id="top" className="flex-1 relative z-10 px-gutter-lg py-gutter-lg flex flex-col gap-gutter-xl">

<div className="flex flex-col gap-gutter-xs border-b border-dark-outline-variant pb-gutter-md">
<div className="flex items-center gap-gutter-xs">

<span data-component-id="badge-dot" data-component-type="badge" data-component-variant="dot" role="status" aria-label="Admin console active" className="inline-block w-2 h-2 rounded-full bg-amber-dot"></span>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">ADMIN CONSOLE · HOSTEL CONTROL</span>
</div>
<h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface uppercase">Munchbox Admin</h1>
</div>

<section aria-label="Live dispatch controls">
<div className="led-neon-frame p-gutter-xs rounded bg-dark-secondary-container border-2 border-dark-secondary">
<article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="bg-dark-surface-container-lowest border border-dark-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
<header className="flex items-center justify-between gap-gutter-sm border-b border-dark-outline-variant pb-gutter-md">
<div className="flex flex-col gap-gutter-xs min-w-0">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">HOME SCREEN SYNC</span>
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface truncate">Live Dispatch</h2>
</div>
<span id="admin-live-badge" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-success shrink-0">LIVE</span>
</header>
<div className="flex flex-col gap-gutter-xs">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Orders Status</span>
<div className="grid grid-cols-2 gap-gutter-sm" role="group" aria-label="Orders availability">
<button type="button" data-orders="open" className="orders-toggle-btn px-gutter-sm py-gutter-sm rounded-sm bg-dark-primary text-dark-on-primary">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Orders Available</span>
</button>
<button type="button" data-orders="closed" className="orders-toggle-btn px-gutter-sm py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Not Available</span>
</button>
</div>
<div id="orders-restart-wrap" className="rounded-sm bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm" hidden={true}>
<div className="flex items-center justify-between gap-gutter-xs"><label htmlFor="orders-restart-time" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Orders resume at</label><span id="orders-restart-preview" className="font-label text-label-sm uppercase text-warning tabular-nums">RESUMES 10:30 PM</span></div>
<input id="orders-restart-time" type="text" defaultValue="10:30 PM" placeholder="e.g. 10:30 PM" className="w-full rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface tabular-nums" />
</div>
</div>
<div id="delivery-settings-box" className="flex flex-col gap-gutter-xs">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Runner Delivery</span>
<div className="grid grid-cols-2 gap-gutter-sm" role="group" aria-label="Delivery availability">
<button type="button" data-delivery="on" className="delivery-toggle-btn px-gutter-sm py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Delivery Available</span>
</button>
<button type="button" data-delivery="off" className="delivery-toggle-btn px-gutter-sm py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Paused</span>
</button>
</div>
<div id="delivery-restart-wrap" className="rounded-sm bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm" hidden={true}>
<div className="flex items-center justify-between gap-gutter-xs">
<label htmlFor="delivery-restart-time" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Restart Time</label>
<span id="restart-preview-tag" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-warning tabular-nums">RESUMES 10:30 PM</span>
</div>
<input id="delivery-restart-time" type="text" defaultValue="10:30 PM" placeholder="e.g. 10:30 PM" className="w-full rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:border-dark-primary focus:ring-0 tabular-nums" /> <label htmlFor="delivery-room-number" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Pickup room number</label>
<input id="delivery-room-number" type="text" inputmode="numeric" placeholder="Enter room number" className="w-full rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface focus:border-dark-primary focus:ring-0" />
<div className="grid grid-cols-3 gap-gutter-xs">
<button type="button" data-time="10:30 PM" className="restart-preset-btn px-gutter-xs py-gutter-xs rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tabular-nums">10:30 PM</span>
</button>
<button type="button" data-time="11:00 PM" className="restart-preset-btn px-gutter-xs py-gutter-xs rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tabular-nums">11:00 PM</span>
</button>
<button type="button" data-time="11:30 PM" className="restart-preset-btn px-gutter-xs py-gutter-xs rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tabular-nums">11:30 PM</span>
</button>
</div>
</div>
</div>
</article>
</div>
</section>

<section aria-label="Upload new snack">
<article className="bg-dark-surface-container-lowest border border-dark-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
<header className="flex items-center justify-between gap-gutter-sm border-b border-dark-outline-variant pb-gutter-md">
<div className="flex flex-col gap-gutter-xs min-w-0">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">CATALOG UPLOAD</span>
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface">Add Snack to Stocks</h2>
</div>
</header>
<div className="flex flex-col items-center gap-gutter-sm">
<div id="upload-led-preview" className="led-frame led-blue w-28 h-28 rounded-md overflow-hidden bg-dark-surface-container p-gutter-xs">
<img id="upload-preview-img" src="/data/embedded-89d580ffb79fc6d3b322.png" alt="Snack LED preview" className="w-full h-full object-cover rounded-sm" />
</div>
<span id="detected-led-label" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-secondary">LED: AUTO-MATCH</span>
</div>
<label htmlFor="snack-image-input" className="cursor-pointer rounded-sm bg-dark-surface-container border border-dashed border-dark-outline px-gutter-md py-gutter-md flex flex-col items-center justify-center gap-gutter-xs text-center">
<span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">cloud_upload</span>
<span data-design-text-token="label-lg" className="font-label text-label-lg uppercase text-dark-on-surface">Upload Pack Image</span>
<input id="snack-image-input" type="file" accept="image/*" className="sr-only" />
</label>
<div className="grid grid-cols-4 gap-gutter-xs" role="group" aria-label="LED preview color">
<button type="button" data-color="148,0,211" aria-pressed="false" className="led-color-btn px-gutter-xs py-gutter-xs rounded-sm border border-dark-outline-variant text-dark-on-surface-variant">
<span className="led-color-swatch" style={{ backgroundColor: '#9400D3' }}></span><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Violet</span>
</button>
<button type="button" data-color="75,0,130" aria-pressed="false" className="led-color-btn px-gutter-xs py-gutter-xs rounded-sm border border-dark-outline-variant text-dark-on-surface-variant">
<span className="led-color-swatch" style={{ backgroundColor: '#4B0082' }}></span><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Indigo</span>
</button>
<button type="button" data-color="0,0,255" aria-pressed="false" className="led-color-btn px-gutter-xs py-gutter-xs rounded-sm border border-dark-outline-variant text-dark-on-surface-variant">
<span className="led-color-swatch" style={{ backgroundColor: '#0000FF' }}></span><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Blue</span>
</button>
<button type="button" data-color="0,128,0" aria-pressed="false" className="led-color-btn px-gutter-xs py-gutter-xs rounded-sm border border-dark-outline-variant text-dark-on-surface-variant">
<span className="led-color-swatch" style={{ backgroundColor: '#008000' }}></span><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Green</span>
</button>
<button type="button" data-color="255,255,0" aria-pressed="false" className="led-color-btn px-gutter-xs py-gutter-xs rounded-sm border border-dark-outline-variant text-dark-on-surface-variant">
<span className="led-color-swatch" style={{ backgroundColor: '#FFFF00' }}></span><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Yellow</span>
</button>
<button type="button" data-color="255,127,0" aria-pressed="false" className="led-color-btn px-gutter-xs py-gutter-xs rounded-sm border border-dark-outline-variant text-dark-on-surface-variant">
<span className="led-color-swatch" style={{ backgroundColor: '#FF7F00' }}></span><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Orange</span>
</button>
<button type="button" data-color="255,0,0" aria-pressed="false" className="led-color-btn px-gutter-xs py-gutter-xs rounded-sm border border-dark-outline-variant text-dark-on-surface-variant">
<span className="led-color-swatch" style={{ backgroundColor: '#FF0000' }}></span><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Red</span>
</button>
</div>
<div className="flex flex-col gap-gutter-sm">
<div className="flex flex-col gap-gutter-xs">
<label htmlFor="snack-name-input" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Product Name</label>
<input id="snack-name-input" type="text" placeholder="e.g. Peri Peri Makhana" className="w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:border-dark-primary focus:ring-0" />
</div>
<div className="flex flex-col gap-gutter-xs">
<label htmlFor="snack-category-select" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Category</label>
<select id="snack-category-select" className="w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface focus:border-dark-primary focus:ring-0">
<option value="Namkeen">Namkeen</option>
<option value="Biscuits">Biscuits</option>
<option value="Juice">Juice</option>
<option value="Chocolates">Chocolates</option>
</select>
</div>
<div className="grid grid-cols-2 gap-gutter-sm">
<div className="flex flex-col gap-gutter-xs">
<label htmlFor="snack-price-input" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Price (₹)</label>
<input id="snack-price-input" type="number" min="1" step="1" defaultValue="30" required={true} className="w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface focus:border-dark-primary focus:ring-0 tabular-nums" />
</div>
<div className="flex flex-col gap-gutter-xs">
<label htmlFor="snack-stock-input" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Stock Count</label>
<input id="snack-stock-input" type="number" min="0" step="1" defaultValue="5" required={true} className="w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface focus:border-dark-primary focus:ring-0 tabular-nums" />
</div>
</div>
</div>

<button id="publish-snack-btn" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="button" className="w-full inline-flex items-center justify-center gap-gutter-md px-gutter-lg py-gutter-md rounded-sm bg-dark-primary text-dark-on-primary uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-dark-on-surface">
<span data-design-text-token="label-lg" className="font-label text-label-lg">Publish Snack</span>
<span className="material-symbols-outlined text-body-lg" aria-hidden="true">add_circle</span>
</button>
<p id="snack-form-status" className="font-label text-label-sm uppercase text-error" role="status" aria-live="polite"></p>
</article>
</section>

<section aria-label="Current inventory" className="flex flex-col gap-gutter-md">
<div className="flex items-center justify-between border-b border-dark-outline-variant pb-gutter-sm">
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface uppercase">Current Inventory</h2>
<span id="admin-stock-count" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-primary tabular-nums">0 ITEMS</span>
</div>
<div id="inventory-grid" className="flex flex-col gap-gutter-md"></div>
</section>
<div className="flex items-center justify-between gap-gutter-sm">
<button id="publish-inventory-btn" type="button" className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-sm bg-dark-primary text-dark-on-primary font-label text-label-sm uppercase tracking-wider hover:bg-dark-on-surface">
<span className="material-symbols-outlined" aria-hidden="true">publish</span><span>Publish</span>
</button>
<span id="inventory-publish-status" className="font-label text-label-sm text-dark-on-surface-variant" role="status" aria-live="polite"></span>
</div>

<section aria-label="Incoming orders" className="flex flex-col gap-gutter-md">
<div className="flex items-center justify-between border-b border-dark-outline-variant pb-gutter-sm">
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface uppercase">Incoming Orders</h2>
<div className="flex items-center gap-gutter-sm">
<button id="admin-notifications-btn" type="button" className="mark-delivered-btn">Enable notifications</button>
<span id="admin-order-count" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-success tabular-nums">0 OPEN</span>
</div>
</div>
<p id="admin-notification-status" className="admin-orders-empty" role="status" aria-live="polite"></p>
<p id="admin-live-alert" className="admin-orders-empty" role="alert" hidden={true}></p>
<div id="admin-orders-list" className="admin-orders-list" aria-live="polite"></div>
</section>
</main>

<section aria-label="Brand highlights" className="relative z-10 border-t border-b border-dark-outline-variant bg-dark-surface-container-lowest overflow-hidden py-gutter-md">
<div className="animate-marquee flex items-center whitespace-nowrap w-max">
<div className="flex items-center gap-gutter-xl pr-gutter-xl">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">GOOD SNACKS</span>
<span data-design-text-token="label-sm" className="font-label text-label-sm text-dark-secondary" aria-hidden="true">*</span>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">GREAT MOMENTS</span>
<span data-design-text-token="label-sm" className="font-label text-label-sm text-dark-secondary" aria-hidden="true">*</span>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">ZERO BORING BREAKS</span>
<span data-design-text-token="label-sm" className="font-label text-label-sm text-dark-secondary" aria-hidden="true">*</span>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">YOUR CRAVINGS. OUR COMMAND.</span>
<span data-design-text-token="label-sm" className="font-label text-label-sm text-dark-secondary" aria-hidden="true">*</span>
</div>
<div className="flex items-center gap-gutter-xl pr-gutter-xl" aria-hidden="true">
<span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">GOOD SNACKS</span>
<span className="font-label text-label-sm text-dark-secondary">*</span>
<span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">GREAT MOMENTS</span>
<span className="font-label text-label-sm text-dark-secondary">*</span>
<span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">ZERO BORING BREAKS</span>
<span className="font-label text-label-sm text-dark-secondary">*</span>
<span className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">YOUR CRAVINGS. OUR COMMAND.</span>
<span className="font-label text-label-sm text-dark-secondary">*</span>
</div>
</div>
</section>

<footer className="relative z-10 bg-dark-surface-container-lowest">
<div className="flex items-center justify-between gap-4">
<div className="flex items-center gap-3">
<span className="footer-brand">MUNCHBOX</span>
<button id="admin-logout-btn" type="button" className="settings-link" aria-label="Sign out"><span className="material-symbols-outlined" aria-hidden="true">logout</span></button>
</div>
<time id="footer-datetime" className="footer-datetime">12 Dec 2026 · 1:18 PM</time>
</div>
</footer>
</div>


</>;
}
