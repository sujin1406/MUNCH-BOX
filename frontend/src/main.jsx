import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

const routes = {
  '/': { component: lazy(() => import('./pages/HomePage.jsx')), bodyClass: 'bg-dark-surface text-dark-on-surface font-body antialiased selection:bg-dark-primary selection:text-dark-on-primary' },
  '/index.html': { component: lazy(() => import('./pages/HomePage.jsx')), bodyClass: 'bg-dark-surface text-dark-on-surface font-body antialiased selection:bg-dark-primary selection:text-dark-on-primary' },
  '/stock.html': { component: lazy(() => import('./pages/StockPage.jsx')), bodyClass: 'bg-dark-surface text-dark-on-surface font-body antialiased selection:bg-dark-primary selection:text-dark-on-primary' },
  '/cart.html': { component: lazy(() => import('./pages/CartPage.jsx')), bodyClass: 'bg-dark-surface text-dark-on-surface font-body antialiased selection:bg-dark-primary selection:text-dark-on-primary' },
  '/history.html': { component: lazy(() => import('./pages/OrdersPage.jsx')) },
  '/item.html': { component: lazy(() => import('./pages/ItemPage.jsx')) },
  '/admin-login.html': { component: lazy(() => import('./pages/AdminLoginPage.jsx')) },
  '/admin.html': { component: lazy(() => import('./pages/AdminPage.jsx')), protected: true, bodyClass: 'bg-dark-surface text-dark-on-surface font-body antialiased selection:bg-dark-primary selection:text-dark-on-primary' },
};

function isDesktopDevice() {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const mobileUa = Boolean(navigator.userAgentData && navigator.userAgentData.mobile)
    || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  if (mobileUa) return false;
  const coarsePointer = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (coarsePointer && hasTouch && window.innerWidth <= 900) return false;
  return true;
}

function MobileOnlyNotice() {
  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: '#14110f',
      color: '#f5efe6',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      textAlign: 'center',
    }}>
      <section style={{
        maxWidth: '420px',
        width: '100%',
        padding: '32px 24px',
        borderRadius: '14px',
        background: '#1c1714',
        border: '1px solid rgba(255, 155, 85, 0.45)',
        boxShadow: '0 0 24px rgba(255, 155, 85, 0.16)',
      }}>
        <div style={{
          width: '48px',
          height: '48px',
          margin: '0 auto 16px',
          border: '1px solid #594b40',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: 'rotate(-6deg)',
          fontWeight: 700,
          fontSize: '20px',
        }}>M</div>
        <p style={{
          margin: '0 0 6px',
          fontSize: '12px',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: '#ff9b55',
        }}>MUNCHBOX · MOBILE ONLY</p>
        <h1 style={{
          margin: '0 0 12px',
          fontSize: '24px',
          fontWeight: 700,
          textTransform: 'uppercase',
        }}>Use Your Mobile Phone</h1>
        <p style={{
          margin: 0,
          fontSize: '15px',
          lineHeight: 1.6,
          color: '#c9bfb3',
        }}>
          This website works only on mobile devices. Please open MUNCHBOX on your phone to browse snacks and place orders.
        </p>
      </section>
    </main>
  );
}

function App() {
  const path = window.location.pathname;
  const route = routes[path] || routes['/'];
  const Page = route.component;
  const [ready, setReady] = useState(false);
  const [desktopBlocked, setDesktopBlocked] = useState(() => isDesktopDevice());

  useEffect(() => {
    const syncDevice = () => setDesktopBlocked(isDesktopDevice());
    window.addEventListener('resize', syncDevice);
    return () => window.removeEventListener('resize', syncDevice);
  }, []);

  useEffect(() => {
    if (desktopBlocked) return undefined;
    let active = true;
    const previousBodyClass = document.body.className;
    document.body.className = route.bodyClass || '';

    if (route.protected) {
      fetch('/api/admin/session', { credentials: 'same-origin', cache: 'no-store' })
        .then((response) => {
          if (!active) return;
          if (!response.ok) window.location.replace('/admin-login.html');
          else setReady(true);
        })
        .catch(() => window.location.replace('/admin-login.html'));
    } else setReady(true);

    return () => {
      active = false;
      document.body.className = previousBodyClass;
    };
  }, [path, route, desktopBlocked]);

  if (desktopBlocked) return <MobileOnlyNotice />;
  if (!ready) return null;
  return <Suspense fallback={null}><Page /></Suspense>;
}

createRoot(document.getElementById('root')).render(<App />);
