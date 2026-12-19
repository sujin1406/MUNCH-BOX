import React, { useEffect } from 'react';
import '../../styles.css';
import '../../shared-header.css';

export default function HomePage() {
  useEffect(() => { import('../../page-runtime.js').then(({ initializePage }) => initializePage()); }, []);
  return <>
<div className="min-h-[1024px] flex flex-col bg-dark-surface text-dark-on-surface relative overflow-x-clip" data-stitch-vh="min-h-[1024px]===min-h-screen">

<div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-25" aria-hidden="true">
<svg className="animate-orbit-slow absolute -right-40 top-12 w-[680px] h-[680px] text-dark-outline-variant" viewBox="0 0 600 600" fill="none">
<circle cx="300" cy="300" r="260" stroke="currentColor" strokeWidth="1" stroke-dasharray="6 10"></circle>
<circle cx="300" cy="300" r="190" stroke="currentColor" strokeWidth="1"></circle>
<circle cx="300" cy="300" r="115" stroke="currentColor" strokeWidth="1" stroke-dasharray="2 8"></circle>
</svg>
</div>

<header className="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant">
<div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin h-20 flex items-center justify-between gap-gutter-lg">

<a href="#top" className="flex items-center gap-gutter-md group focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary rounded-sm">
<div className="w-10 h-10 border border-dark-outline flex items-center justify-center -rotate-6 transition-transform duration-state-change ease-state-change group-hover:rotate-0">
<span data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface">M</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline">
<span data-design-text-token="headline-md" className="font-headline text-headline-md tracking-wide text-dark-on-surface uppercase">MUNCH</span>
<span data-design-text-token="title-md" className="font-title text-title-md tracking-wide text-dark-on-surface-variant uppercase">BOX</span>
</div>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">HOSTEL SNACKS. DELIVERED.</span>
</div>
</a>

<nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-xl">
<a href="#top" className="font-body text-body-md text-dark-on-surface border-b border-dark-primary pb-1 transition-colors duration-state-change ease-state-change">
<span className="material-symbols-outlined" aria-hidden="true">home</span>
<span data-design-text-token="body-md" className="font-body text-body-md">Home</span>
</a>
<a href="stock.html" className="font-body text-body-md text-dark-on-surface-variant hover:text-dark-on-surface pb-1 transition-colors duration-state-change ease-state-change">
<span className="material-symbols-outlined" aria-hidden="true">inventory_2</span>
<span data-design-text-token="body-md" className="font-body text-body-md">Stocks</span>
</a>
<button id="bag-button" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" aria-label="Bag with 2 items" className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm text-dark-on-surface font-body transition-colors duration-state-change ease-state-change hover:bg-dark-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary">
<span className="material-symbols-outlined text-title-md" aria-hidden="true">shopping_bag</span>
<span data-design-text-token="body-md" className="font-body text-body-md">Bag</span>
<span id="bag-count" data-component-id="badge-numeric" data-component-type="badge" data-component-variant="numeric" role="status" aria-hidden="true" className="inline-flex items-center justify-center min-w-[24px] h-6 px-gutter-sm rounded-full bg-dark-primary text-dark-on-primary tabular-nums"><span data-design-text-token="label-sm" className="font-label text-label-sm">0</span></span>
</button>
<a href="history.html" className="font-body text-body-md text-dark-on-surface-variant hover:text-dark-on-surface pb-1 transition-colors duration-state-change ease-state-change"><span className="material-symbols-outlined" aria-hidden="true">receipt_long</span><span>Orders</span></a>
</nav>
</div>
</header>

<main id="top" className="flex-1 relative z-10">

<section className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin pt-section pb-section">
<div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">

<div className="lg:col-span-7">
<div className="led-neon-frame rounded-lg border-2 border-amber-dot bg-dark-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">

<div className="flex items-center gap-gutter-md">

<span data-component-id="badge-dot" data-component-type="badge" data-component-variant="dot" role="status" aria-label="Club open" className="inline-block w-2 h-2 rounded-full bg-amber-dot"></span>

<span data-component-id="typography-label" data-component-type="typography" data-component-variant="label" data-design-text-token="label-sm" className="font-label text-label-sm uppercase tracking-widest text-dark-on-surface-variant">THE HOSTEL SNACK</span>
<span className="h-px w-12 bg-dark-outline-variant hidden sm:inline-block" aria-hidden="true"></span>
</div>

<div className="flex flex-col">

<h1 data-component-id="typography-display" data-component-type="typography" data-component-variant="display" data-design-text-token="display-xl" className="led-neon-text font-display text-display-xl-mobile lg:text-display-xl uppercase text-dark-primary text-balance">YOUR CRAVINGS.</h1>
<p data-design-text-token="display-xl" className="font-display text-display-xl-mobile lg:text-display-xl uppercase text-dark-on-surface-variant text-balance">OUR COMMAND.</p>
</div>


<p data-component-id="typography-body" data-component-type="typography" data-component-variant="body" data-design-text-token="body-lg" className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">Midnight cravings, study-break rituals, little rewards. Your favourite snacks are closer than ever.</p>

<div className="flex flex-wrap items-center gap-gutter-lg pt-gutter-sm">

<button id="explore-snacks-btn" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="button" className="inline-flex items-center justify-center gap-gutter-md px-gutter-lg py-gutter-md rounded-sm bg-dark-primary text-dark-on-primary font-label uppercase tracking-wider transition-colors duration-state-change ease-state-change hover:bg-dark-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary">
<span id="explore-snacks-label" data-design-text-token="label-lg" className="font-label text-label-lg">Explore Snacks</span>
<span className="material-symbols-outlined text-body-lg" aria-hidden="true">north_east</span>
</button>
<span id="explore-status-hint" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant" hidden={true}>Delivery currently paused.</span>
</div>
</div>
</div>

<div className="lg:col-span-5 flex flex-col gap-gutter-md relative">
<div className="flex items-center justify-between px-gutter-xs">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">A LITTLE SOMETHING EXTRA.</span>
<span id="time-mood-label" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-secondary">NIGHT CRAVINGS INCOMING</span>
</div>

<div className="p-gutter-xs rounded bg-dark-secondary-container border-2 border-dark-outline">
<article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="bg-dark-surface-container-lowest border border-dark-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-lg">
<header className="flex items-center justify-between gap-gutter-md border-b border-dark-outline-variant pb-gutter-md">
<div className="flex flex-col gap-gutter-xs">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">ADMIN DISPATCH · LIVE</span>
<h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface">Hostel Runner Live</h2>
</div>

<div id="delivery-status-badge" className="flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container border border-dark-outline-variant">
<span className="relative flex h-2.5 w-2.5 items-center justify-center">
<span id="status-pulse-ring" className="animate-delivery-pulse absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
<span id="status-pulse-dot" className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
</span>
<span id="delivery-status-pill" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-success">Available</span>
</div>
</header>

<div id="orders-status-box" className="w-full rounded-sm bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md transition-opacity duration-state-change ease-state-change">
<div className="flex items-center gap-gutter-sm">
<span id="orders-icon" className="material-symbols-outlined text-title-md text-success" aria-hidden="true">inventory_2</span>
<span id="orders-headline" data-design-text-token="label-lg" className="font-label text-label-lg uppercase text-dark-on-surface">Orders Available</span>
</div>
<span id="orders-status-tag" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">ADMIN</span>
</div>

<div id="orders-timing-box" className="rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md" hidden={true}>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">ORDERS RESUME AT</span>
<span id="orders-resume-time" data-design-text-token="label-lg" className="font-label text-label-lg uppercase text-dark-primary tabular-nums">10:30 PM</span>
</div>

<div id="delivery-banner" className="relative overflow-hidden rounded-sm bg-dark-surface-container border border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm transition-opacity duration-state-change ease-state-change">
<div className="flex items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<span id="delivery-icon" className="material-symbols-outlined text-title-md text-success" aria-hidden="true">electric_moped</span>
<span id="delivery-headline" data-design-text-token="label-lg" className="font-label text-label-lg uppercase text-dark-on-surface">Delivery Available</span>
</div>
<span id="delivery-sub-badge" data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">LIVE</span>
</div>
<div className="h-1 w-full bg-dark-surface-container-lowest rounded-full overflow-hidden">
<div id="runner-track-bar" className="animate-runner-sweep h-full w-1/3 bg-success rounded-full"></div>
</div>
</div>

<div id="delivery-resume-box" className="rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md" hidden={true}>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">DELIVERY RESUMES AT</span>
<span id="delivery-resume-time" data-design-text-token="label-lg" className="font-label text-label-lg uppercase text-dark-primary tabular-nums">10:30 PM</span>
</div>
<div id="pickup-room-box" className="rounded-sm bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md" hidden={true}>
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">GRAB YOUR SNACK FROM ROOM NUMBER</span>
<span id="pickup-room-number" data-design-text-token="label-lg" className="font-label text-label-lg uppercase text-dark-primary tabular-nums">—</span>
</div>
<div className="flex flex-col gap-gutter-sm">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">Select Your Wing</span>
<div className="grid grid-cols-2 gap-gutter-sm" role="group" aria-label="Hostel wing selector">
<button type="button" data-wing="Noyyal" data-eta="8 min" data-note="Common Room drop or door knock." className="wing-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-primary text-dark-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change">
<span data-design-text-token="label-lg" className="font-label text-label-lg">Noyyal</span>
</button>
<button type="button" data-wing="Annex" data-eta="Soon" data-note="It will be available soon." className="wing-btn px-gutter-md py-gutter-sm rounded-sm bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change">
<span data-design-text-token="label-lg" className="font-label text-label-lg">Annex</span>
</button>
</div>
</div>

<div className="grid grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-dark-outline-variant">
<div className="flex flex-col gap-gutter-xs">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">EST. ARRIVAL</span>
<span id="wing-eta" data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface tabular-nums">8 min</span>
</div>
<div className="flex flex-col gap-gutter-xs">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">DELIVERY FEE</span>
<span data-design-text-token="headline-md" className="font-headline text-headline-md text-dark-on-surface tabular-nums">₹0</span>
</div>
</div>
<div className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-dark-outline-variant">
<p id="wing-note" data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant">Noyyal: Common Room drop or door knock.</p>
<div className="border border-dark-outline px-gutter-md py-gutter-sm -rotate-3 shrink-0 bg-dark-surface">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface">THE MIDNIGHT FIX.</span>
</div>
</div>
</article>
</div>
</div>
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
<div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
<div className="flex items-center gap-gutter-sm">
<span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-dark-on-surface-variant">MUNCHBOX</span>
<a href="admin-login.html" aria-label="Admin settings" className="admin-settings-btn inline-flex items-center justify-center w-7 h-7 rounded-full text-dark-on-surface-variant hover:text-dark-primary hover:bg-dark-surface-container transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary">
<span className="admin-settings-icon material-symbols-outlined text-body-md transition-transform duration-300 ease-out" aria-hidden="true">settings</span>
</a>
</div>
<span id="footer-datetime" data-design-text-token="body-md" className="font-body text-body-md text-dark-on-surface-variant tabular-nums">12 Dec 2026 · 11:54 AM</span>
</div>
</footer>
</div>


</>;
}
