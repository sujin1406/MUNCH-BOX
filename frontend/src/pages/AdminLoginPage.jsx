import React, { useEffect } from 'react';
import '../../admin-login.css';
import '../../shared-header.css';

export default function AdminLoginPage() {
  useEffect(() => { import('../../page-runtime.js').then(({ initializePage }) => initializePage()); }, []);
  return <>
<main className="login-page">
<a className="login-brand" href="index.html" aria-label="MUNCHBOX home">
<span className="brand-mark">M</span>
<span className="brand-wordmark"><strong>MUNCH</strong><span>BOX</span></span>
</a>
<section className="login-card" aria-labelledby="login-title">
<div className="login-eyebrow"><span className="material-symbols-outlined" aria-hidden="true">admin_panel_settings</span>SECURE ADMIN ACCESS</div>
<h1 id="login-title">Admin sign in</h1>
<p className="login-description">Enter your admin email and six-digit password.</p>
<form id="admin-login-form" novalidate={true}>
<label htmlFor="admin-email">Email address</label>
<input id="admin-email" name="email" type="email" autoComplete="username" inputmode="email" maxLength="254" required={true} placeholder="admin@example.com" />
<label htmlFor="admin-password">Password</label>
<input id="admin-password" name="password" type="password" autoComplete="current-password" inputmode="numeric" pattern="[0-9]{6}" minLength="6" maxLength="6" required={true} placeholder="6 digits" aria-describedby="login-message" />
<p id="login-message" className="login-message" role="status" aria-live="polite"></p>
<button id="admin-login-submit" type="submit"><span>Sign in</span><span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></button>
</form>
<a className="back-home" href="index.html"><span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>Back to MUNCHBOX</a>
</section>
<footer className="login-footer">ADMIN ACCESS IS PROTECTED</footer>
</main>
</>;
}
