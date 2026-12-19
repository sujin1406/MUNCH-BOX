import React, { useEffect } from 'react';
import '../../stock.css';
import '../../shared-header.css';

export default function StockPage() {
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

<header className="stock-page-header sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant">
<div className="max-w-none w-full mx-auto px-gutter-lg lg:px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
<a href="index.html" className="flex items-center gap-gutter-sm group focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded-sm">
<div className="w-9 h-9 border border-dark-outline flex items-center justify-center -rotate-6 shrink-0"><span className="font-headline text-headline-md text-dark-on-surface">M</span></div>
<div className="flex flex-col"><div className="flex items-baseline"><span className="font-headline text-title-md tracking-wide text-dark-on-surface uppercase">MUNCH</span><span className="font-title text-title-md tracking-wide text-dark-on-surface-variant uppercase">BOX</span></div><span className="font-label text-label-sm uppercase text-dark-on-surface-variant">HOSTEL SNACKS. DELIVERED.</span></div>
</a>
<nav aria-label="Primary" className="stock-primary-nav flex items-center">
<a href="index.html" className="font-body text-body-md text-dark-on-surface-variant hover:text-dark-on-surface"><span className="material-symbols-outlined" aria-hidden="true">home</span>Home</a>
<a href="#top" className="font-body text-body-md text-dark-on-surface border-b border-dark-primary"><span className="material-symbols-outlined" aria-hidden="true">inventory_2</span>Stocks</a>
<button id="bag-button" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" aria-label="Bag with 0 items" className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-dark-on-surface font-body hover:bg-dark-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary"><span className="material-symbols-outlined text-title-md" aria-hidden="true">shopping_bag</span><span data-design-text-token="body-md" className="font-body text-body-md">Bag</span><span id="bag-count" className="inline-flex items-center justify-center min-w-6 h-6 px-gutter-xs rounded-full bg-dark-primary text-dark-on-primary tabular-nums"><span id="bag-count-text" className="font-label text-label-sm">0</span></span></button>
<a href="history.html" className="font-body text-body-md text-dark-on-surface-variant hover:text-dark-on-surface"><span className="material-symbols-outlined" aria-hidden="true">receipt_long</span>Orders</a>
</nav>
</div>
</header>
<div className="stock-scroll-content">
<div id="search-bar-panel" className="bg-dark-surface-container-lowest px-gutter-lg py-gutter-sm flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md text-dark-on-surface-variant" aria-hidden="true">search</span><input id="stock-search-input" type="search" placeholder="Search snacks..." className="w-full bg-transparent border-0 text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant focus:ring-0 p-0" /><button id="search-clear-btn" type="button" className="text-dark-on-surface-variant hover:text-dark-on-surface"><span className="font-label text-label-sm uppercase">Clear</span></button></div>

<main id="top" className="flex-1 relative z-10 px-gutter-lg py-gutter-lg flex flex-col gap-gutter-xl">

<section aria-label="Snack categories" className="flex flex-col gap-gutter-sm border-b border-dark-outline-variant pb-gutter-md">
<div className="flex items-center justify-between gap-gutter-sm">
<div className="flex items-center gap-gutter-xs">

<span data-component-id="badge-dot" data-component-type="badge" data-component-variant="dot" role="status" aria-label="Stock live" className="inline-block w-2 h-2 rounded-full bg-amber-dot"></span>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">EXPLORE STOCKS</span>
</div>
<span id="visible-count-label" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant tabular-nums">0 ITEMS</span>
</div>
<div className="flex flex-wrap items-center gap-gutter-xs" role="tablist" aria-label="Filter snacks by category">
<button type="button" role="tab" aria-selected="true" data-cat-filter="all" className="cat-pill px-gutter-md py-gutter-xs rounded-full bg-dark-primary text-dark-on-primary border border-dark-primary transition-colors duration-state-change ease-state-change">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">All</span>
</button>
<button type="button" role="tab" aria-selected="false" data-cat-filter="namkeen" className="cat-pill px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant transition-colors duration-state-change ease-state-change">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Namkeen</span>
</button>
<button type="button" role="tab" aria-selected="false" data-cat-filter="biscuits" className="cat-pill px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant transition-colors duration-state-change ease-state-change">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Biscuits</span>
</button>
<button type="button" role="tab" aria-selected="false" data-cat-filter="juice" className="cat-pill px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant transition-colors duration-state-change ease-state-change">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Juice</span>
</button>
<button type="button" role="tab" aria-selected="false" data-cat-filter="chocolates" className="cat-pill px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant transition-colors duration-state-change ease-state-change">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase">Chocolates</span>
</button>
</div>
</section>
<div className="flex items-center gap-gutter-xs text-dark-on-surface-variant">
<span className="material-symbols-outlined text-body-md text-dark-secondary" aria-hidden="true">touch_app</span>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-wider">Click the products to know more</span>
</div>
<div id="stock-no-results" role="status" aria-live="polite" className="rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest px-gutter-lg py-gutter-xl text-center" hidden={true}>
<span className="material-symbols-outlined text-title-md text-dark-secondary" aria-hidden="true">search_off</span>
<p className="font-headline text-headline-md text-dark-on-surface">No results found</p>
<p className="font-body text-body-md text-dark-on-surface-variant">Try another search or category.</p>
</div>

<section className="category-section flex flex-col gap-gutter-md" data-category="namkeen">
<div className="flex items-baseline justify-between border-b border-dark-outline-variant pb-gutter-xs"><h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface uppercase">Namkeen</h2><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">CRUNCHY & SAVORY</span></div>
<div className="grid grid-cols-1 gap-gutter-md"></div>
</section>
<section className="category-section flex flex-col gap-gutter-md" data-category="biscuits">
<div className="flex items-baseline justify-between border-b border-dark-outline-variant pb-gutter-xs"><h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface uppercase">Biscuits</h2><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">TEA & STUDY BREAK</span></div>
<div className="grid grid-cols-1 gap-gutter-md"></div>
</section>
<section className="category-section flex flex-col gap-gutter-md" data-category="juice">
<div className="flex items-baseline justify-between border-b border-dark-outline-variant pb-gutter-xs"><h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface uppercase">Juice</h2><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">CHILLED POURS</span></div>
<div className="grid grid-cols-1 gap-gutter-md"></div>
</section>
<section className="category-section flex flex-col gap-gutter-md" data-category="chocolates">
<div className="flex items-baseline justify-between border-b border-dark-outline-variant pb-gutter-xs"><h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface uppercase">Chocolates</h2><span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">MIDNIGHT SWEET FIX</span></div>
<div className="grid grid-cols-1 gap-gutter-md"></div>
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
<span id="footer-datetime" data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant tabular-nums">12 Dec 2026 · 12:15 PM</span>
</div>
</footer>
</div>
</div>


</>;
}
