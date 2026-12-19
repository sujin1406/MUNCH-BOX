import { pool } from './db.js';

const supabaseUrl = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const secretKey = process.env.SUPABASE_SECRET_KEY || '';
const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';

if (!supabaseUrl || !secretKey || !email || !/^\d{6}$/.test(password)) {
  console.error('Admin setup needs Supabase server credentials, an email, and a six-digit numeric password.');
  process.exitCode = 1;
} else {
  const authRequest = async (url, method, body) => {
    const headers = { apikey: secretKey, 'Content-Type': 'application/json' };
    if (!secretKey.startsWith('sb_secret_')) headers.Authorization = `Bearer ${secretKey}`;
    const response = await fetch(url, {
      method,
      headers,
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`Supabase Auth returned HTTP ${response.status}`);
    return data;
  };

  try {
    let user = null;
    for (let page = 1; page <= 100 && !user; page++) {
      const headers = { apikey: secretKey };
      if (!secretKey.startsWith('sb_secret_')) headers.Authorization = `Bearer ${secretKey}`;
      const response = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=${page}&per_page=100`, {
        headers,
      });
      if (!response.ok) throw new Error(`Supabase Auth returned HTTP ${response.status}`);
      const data = await response.json();
      const users = Array.isArray(data.users) ? data.users : [];
      user = users.find((candidate) => String(candidate.email || '').trim().toLowerCase() === email) || null;
      if (users.length < 100) break;
    }

    if (user) {
      const updated = await authRequest(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(user.id)}`, 'PUT', {
        password,
        email_confirm: true,
      });
      user = updated.user || updated;
    } else {
      const created = await authRequest(`${supabaseUrl}/auth/v1/admin/users`, 'POST', {
        email,
        password,
        email_confirm: true,
      });
      user = created.user || created;
    }

    if (!user?.id) throw new Error('Supabase Auth did not return a user id.');
    await pool.query(
      `insert into public.admin_users (user_id, is_active) values ($1, true)
       on conflict (user_id) do update set is_active = true`,
      [user.id]
    );
    console.log('Supabase Auth admin user is provisioned and allowlisted. The password was not saved by MUNCHBOX.');
  } catch (error) {
    console.error('Admin provisioning failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
