import React, { useEffect } from 'react';
import '../../cart.css';
import '../../shared-header.css';

export default function CartPage() {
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
<div className="cart-header-row px-gutter-lg py-gutter-md">
<a href="index.html" className="flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded-sm">
<div className="w-9 h-9 border border-dark-outline flex items-center justify-center -rotate-6 shrink-0">
<span data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface">M</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline">
<span data-design-text-token="title-md" className="font-headline text-title-md tracking-wide text-dark-on-surface uppercase">MUNCH</span>
<span data-design-text-token="title-md" className="font-title text-title-md tracking-wide text-dark-on-surface-variant uppercase">BOX</span>
</div>
</div>
</a>
<nav aria-label="Primary" className="cart-primary-nav px-gutter-lg pb-gutter-sm flex items-center justify-center gap-gutter-xl border-t border-dark-outline-variant pt-gutter-sm">
<a href="index.html" className="font-body text-body-md text-dark-on-surface-variant hover:text-dark-on-surface pb-0.5">
<span className="material-symbols-outlined" aria-hidden="true">home</span>
<span data-design-text-token="body-md" className="font-body text-body-md">Home</span>
</a>
<a href="stock.html" className="font-body text-body-md text-dark-on-surface-variant hover:text-dark-on-surface pb-0.5">
<span className="material-symbols-outlined" aria-hidden="true">inventory_2</span>
<span data-design-text-token="body-md" className="font-body text-body-md">Stocks</span>
</a>
<a id="bag-button" href="cart.html" aria-current="page" aria-label="Bag" className="cart-bag-tab inline-flex items-center gap-gutter-xs font-body text-body-md text-dark-on-surface pb-0.5">
<span className="material-symbols-outlined text-title-md" aria-hidden="true">shopping_bag</span>
<span>Bag</span>
<span id="bag-count" role="status" className="inline-flex items-center justify-center min-w-6 h-6 px-gutter-xs rounded-full bg-dark-primary text-dark-on-primary tabular-nums"><span id="bag-count-text" className="font-label text-label-sm">0</span></span>
</a>
<a href="history.html" className="font-body text-body-md text-dark-on-surface-variant hover:text-dark-on-surface pb-0.5"><span className="material-symbols-outlined" aria-hidden="true">receipt_long</span>Orders</a>
</nav>
</div>
</header>

<main id="top" className="flex-1 relative z-10 px-gutter-lg py-gutter-lg flex flex-col gap-gutter-xl">

<div className="flex flex-col gap-gutter-xs border-b border-dark-outline-variant pb-gutter-md">
<div className="flex items-center gap-gutter-xs">

<span data-component-id="badge-dot" data-component-type="badge" data-component-variant="dot" role="status" aria-label="Bag ready" className="inline-block w-2 h-2 rounded-full bg-amber-dot"></span>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">YOUR BAG · HOSTEL DISPATCH</span>
</div>
<h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface uppercase">Checkout Bag</h1>
</div>

<section id="bag-items-section" aria-label="Bag items" className="flex flex-col gap-gutter-md transition-opacity duration-state-change ease-state-change">

<article data-price="20" data-stock="6" className="cart-item led-frame led-blue bg-dark-surface-container-lowest rounded-sm p-gutter-md flex flex-col gap-gutter-md">
<div className="flex items-center gap-gutter-md">
<div className="led-frame led-blue w-20 h-20 shrink-0 rounded-md overflow-hidden bg-dark-surface-container p-gutter-xs">
<img src="/data/embedded-299fc4ba174a7a3de9df.png" alt="Masala Crunch Sev" className="adaptive-led-img w-full h-full object-cover rounded-sm" />
</div>
<div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant tabular-nums">AVAILABLE - 6</span>
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface truncate">Masala Crunch Sev</h2>
</div>
<button type="button" className="remove-item text-dark-on-surface-variant hover:text-error shrink-0" aria-label="Remove Masala Crunch Sev">
<span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
</button>
</div>
<div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant">
<span data-design-text-token="headline-md" className="line-total font-headline text-headline-md text-dark-primary tabular-nums">₹20</span>
<div className="flex items-center gap-gutter-sm bg-dark-surface-container border border-dark-outline-variant rounded-sm p-gutter-xs" role="group" aria-label="Quantity for Masala Crunch Sev">
<button type="button" className="qty-minus w-8 h-8 inline-flex items-center justify-center rounded-sm text-dark-on-surface hover:bg-dark-surface-container-high" aria-label="Decrease quantity">
<span className="material-symbols-outlined text-title-md" aria-hidden="true">remove</span>
</button>
<span data-design-text-token="label-lg" className="qty-value font-label text-label-lg text-dark-on-surface min-w-6 text-center tabular-nums">1</span>
<button type="button" className="qty-plus w-8 h-8 inline-flex items-center justify-center rounded-sm bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container" aria-label="Increase quantity">
<span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
</button>
</div>
</div>
</article>

<article data-price="30" data-stock="3" className="cart-item led-frame led-gold bg-dark-surface-container-lowest rounded-sm p-gutter-md flex flex-col gap-gutter-md">
<div className="flex items-center gap-gutter-md">
<div className="led-frame led-gold w-20 h-20 shrink-0 rounded-md overflow-hidden bg-dark-surface-container p-gutter-xs">
<img src="https://lh3.googleusercontent.com/aida/ALJJyrCKXlMMwo0lUC06s-Ona-NqXljM5Z_YHdEoUAdG1S3L8dccMKxykPkyUtxTyl1woNBy6YHNMwXsvtHB0rQMe4VUbfqCMScGK4D0kNNCBqsaTRsBO-ov42uiqmfcyf8WYqUrW9mvw1cIFkve6vTBE9NVNQU-Ct12NhWUIdNoh9CQitN_dMvjrlJohwOr_j60Pcta4GDAWFciq8etYzCV51afvORuBa2hBxM7ZBRRRyiPAlHAOlMkiEG4D-5osHEj" alt="Butter Cream Wafers" className="adaptive-led-img w-full h-full object-cover rounded-sm" />
</div>
<div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant tabular-nums">AVAILABLE - 3</span>
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface truncate">Butter Cream Wafers</h2>
</div>
<button type="button" className="remove-item text-dark-on-surface-variant hover:text-error shrink-0" aria-label="Remove Butter Cream Wafers">
<span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
</button>
</div>
<div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant">
<span data-design-text-token="headline-md" className="line-total font-headline text-headline-md text-dark-primary tabular-nums">₹30</span>
<div className="flex items-center gap-gutter-sm bg-dark-surface-container border border-dark-outline-variant rounded-sm p-gutter-xs" role="group" aria-label="Quantity for Butter Cream Wafers">
<button type="button" className="qty-minus w-8 h-8 inline-flex items-center justify-center rounded-sm text-dark-on-surface hover:bg-dark-surface-container-high" aria-label="Decrease quantity">
<span className="material-symbols-outlined text-title-md" aria-hidden="true">remove</span>
</button>
<span data-design-text-token="label-lg" className="qty-value font-label text-label-lg text-dark-on-surface min-w-6 text-center tabular-nums">1</span>
<button type="button" className="qty-plus w-8 h-8 inline-flex items-center justify-center rounded-sm bg-dark-surface-container-high border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container" aria-label="Increase quantity">
<span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
</button>
</div>
</div>
</article>

<div id="empty-bag-state" className="bg-dark-surface-container-lowest border border-dark-outline-variant rounded-sm p-gutter-lg flex flex-col items-center text-center gap-gutter-sm" hidden={true}>
<span className="material-symbols-outlined text-display-lg text-dark-on-surface-variant" aria-hidden="true">shopping_bag</span>
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface">Your bag is empty</h2>
<p data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant">Head back to Stocks to add snacks.</p>
</div>
</section>

<section aria-label="Order summary">
<div className="led-neon-frame p-gutter-xs rounded bg-dark-secondary-container border-2 border-dark-secondary">
<article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="bg-dark-surface-container-lowest border border-dark-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md">
<header className="flex items-center justify-between gap-gutter-sm border-b border-dark-outline-variant pb-gutter-md">
<div className="flex flex-col gap-gutter-xs min-w-0">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">HOSTEL DROPOFF</span>
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface truncate">Order Summary</h2>
</div>
<span id="cart-eta-label" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-success shrink-0 whitespace-nowrap">8 MIN ETA</span>
</header>

<div className="flex flex-col gap-gutter-xs">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Delivery Wing</span>
<div className="grid grid-cols-2 gap-gutter-sm" role="group" aria-label="Delivery wing">
<button type="button" data-wing="Noyyal" className="cart-wing-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-primary text-dark-on-primary">
<span data-design-text-token="label-lg" className="font-label text-label-lg">Noyyal</span>
</button>
<button type="button" data-wing="Annex" className="cart-wing-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant">
<span data-design-text-token="label-lg" className="font-label text-label-lg">Annex</span>
</button>
</div>
<p id="cart-wing-note" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant" hidden={true}>It would be available soon for Annex.</p>
</div>
<div className="flex flex-col gap-gutter-xs">
<label htmlFor="customer-name" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Name for this order</label>
<input id="customer-name" name="customerName" type="text" autoComplete="name" maxLength="60" required={true} placeholder="Enter your name" className="w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:border-dark-primary focus:ring-0" />
</div>

<div id="room-section" className="flex flex-col gap-gutter-sm transition-opacity duration-state-change ease-state-change">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Room / Drop Point</span>

<div className="grid grid-cols-2 gap-gutter-sm" role="group" aria-label="Select campus">
<button type="button" data-campus="SEC" className="campus-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">SEC</span>
</button>
<button type="button" data-campus="SIMATS" className="campus-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">SIMATS</span>
</button>
</div>

<div className="flex flex-col gap-gutter-xs">
<label htmlFor="floor-select" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Floor</label>
<select id="floor-select" className="w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface focus:border-dark-primary focus:ring-0">
<option value="1">1st Floor</option>
<option value="2">2nd Floor</option>
<option value="3">3rd Floor</option>
<option value="4">4th Floor</option>
<option value="5">5th Floor</option>
<option value="6">6th Floor</option>
<option value="7">7th Floor</option>
</select>
</div>

<div id="sec-block-wrap" className="flex flex-col gap-gutter-xs">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">SEC Block (Floors 1–3)</span>
<div className="grid grid-cols-2 gap-gutter-sm" role="group" aria-label="SEC block">
<button type="button" data-block="BN" className="block-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">New Block (BN)</span>
</button>
<button type="button" data-block="B" className="block-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Old Block (B)</span>
</button>
</div>
</div>

<div className="flex flex-col gap-gutter-xs">
<div className="flex items-center justify-between gap-gutter-sm">
<label htmlFor="room-input" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Room Number</label>
<span id="room-prefix-hint" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-secondary">STARTS WITH BN</span>
</div>
<input id="room-input" type="text" defaultValue="BN204" placeholder="e.g. BN204" className="w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:border-dark-primary focus:ring-0 tabular-nums" />
</div>
</div>

<div id="payment-section" className="flex flex-col gap-gutter-xs transition-opacity duration-state-change ease-state-change">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Payment</span>
<div className="grid grid-cols-2 gap-gutter-sm" role="group" aria-label="Payment method">
<button type="button" className="pay-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container-high border border-dark-primary text-dark-on-surface">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">UPI on Delivery</span>
</button>
<button type="button" className="pay-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Cash</span>
</button>
</div>
</div>

<div id="totals-section" className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant transition-opacity duration-state-change ease-state-change">
<div className="flex items-center justify-between">
<span data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant">Items Subtotal</span>
<span id="subtotal-val" data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface tabular-nums">₹50</span>
</div>
<div className="flex items-center justify-between">
<span data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant">Hostel Delivery Fee</span>
<span data-design-text-token="body-md" className="font-body text-body-md text-success tabular-nums">₹0</span>
</div>
<div className="flex items-center justify-between pt-gutter-sm border-t border-dark-outline-variant">
<span data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface">Total</span>
<span id="total-val" data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-primary tabular-nums">₹50</span>
</div>
</div>


<p id="cart-admin-status" className="font-label text-label-sm uppercase text-dark-on-surface-variant" role="status" aria-live="polite"></p>
<button id="place-order-btn" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="button" className="w-full inline-flex items-center justify-center gap-gutter-md px-gutter-lg py-gutter-md rounded-sm bg-dark-primary text-dark-on-primary uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-dark-on-surface">
<span id="place-order-label" data-design-text-token="label-lg" className="font-label text-label-lg tabular-nums">Place Order · ₹50</span>
<span className="material-symbols-outlined text-body-lg" aria-hidden="true">bolt</span>
</button>
<div id="order-confirmed-banner" className="rounded-sm bg-dark-surface-container border border-success p-gutter-md flex flex-col items-start gap-gutter-sm" hidden={true}>
<span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">check_circle</span>
<span data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface">Order recorded. Open WhatsApp and tap Send to notify MUNCHBOX.</span>
<a id="whatsapp-send-order" href="#" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-sm bg-dark-primary text-dark-on-primary font-label text-label-sm uppercase" hidden={true}>
<span className="material-symbols-outlined" aria-hidden="true">chat</span>Open WhatsApp to Send Order
</a>
</div>
</article>
</div>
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
<div className="px-gutter-lg py-gutter-md flex flex-col items-start gap-gutter-xs">
<div className="flex items-center gap-gutter-sm">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">MUNCHBOX</span>
<a href="admin-login.html" aria-label="Admin settings" className="admin-settings-btn inline-flex items-center justify-center w-7 h-7 rounded-full text-dark-on-surface-variant hover:text-dark-primary hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary">
<span className="admin-settings-icon material-symbols-outlined text-body-md transition-transform duration-300 ease-out" aria-hidden="true">settings</span>
</a>
</div>
<span id="footer-datetime" data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant tabular-nums">12 Dec 2026 · 12:32 PM</span>
</div>
</footer>
</div>


</>;
}
