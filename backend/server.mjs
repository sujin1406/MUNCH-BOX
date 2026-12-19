import { randomBytes, randomUUID } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.join(projectRoot, 'frontend', 'dist');
const supabaseUrl = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY || '';
const port = Number(process.env.PORT) || 4173;
const secureCookie = process.env.NODE_ENV === 'production';
const sessionLifetimeMs = 8 * 60 * 60 * 1000;
const maxLoginAttempts = 10;
const loginWindowMs = 30 * 1000;

const sessions = new Map();
const loginAttempts = new Map();
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};
const protectedFiles = new Set(['/admin.html', '/admin.js', '/admin.css']);
const reactRoutes = new Set(['/', '/index.html', '/stock.html', '/cart.html', '/history.html', '/item.html', '/admin-login.html', '/admin.html']);
const privateFiles = new Set(['.env', '.env.example', 'server.mjs', 'package.json']);

function sendJson(response, status, data, headers = {}) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  response.end(JSON.stringify(data));
}

function readCookies(request) {
  const cookies = {};
  (request.headers.cookie || '').split(';').forEach(function (part) {
    const separator = part.indexOf('=');
    if (separator < 0) return;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    try { cookies[key] = decodeURIComponent(value); } catch { cookies[key] = ''; }
  });
  return cookies;
}

function currentSession(request) {
  const token = readCookies(request).munchbox_admin_session;
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return { token, ...session };
}

async function isAdmin(request) {
  const session = currentSession(request);
  if (!session) return false;
  try {
    const { rowCount } = await pool.query(
      'select 1 from public.admin_users where user_id = $1 and is_active = true', [session.userId]
    );
    if (rowCount) return true;
  } catch {}
  sessions.delete(session.token);
  return false;
}

function rateLimitFor(request) {
  const ip = request.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + loginWindowMs };
    loginAttempts.set(ip, entry);
  }
  return { ip, entry, blocked: entry.count >= maxLoginAttempts, retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
}

async function readJson(request, maxBytes = 65536) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBytes) throw new Error('Request is too large.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function clearSessionCookie() {
  return `munchbox_admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secureCookie ? '; Secure' : ''}`;
}

function customerCookie(request) {
  const value = readCookies(request).munchbox_customer_id || '';
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value) ? value : null;
}

function customerCookieHeader(customerId) {
  return `munchbox_customer_id=${encodeURIComponent(customerId)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000${secureCookie ? '; Secure' : ''}`;
}

function productForApp(row) {
  return { id: row.id, name: row.name, category: row.category, price: row.price_rupees, stock: row.stock, image: row.image_url, ledColor: row.led_color || null };
}

function settingsForApp(row) {
  return {
    ordersAvailable: row.orders_available,
    deliveryAvailable: row.delivery_available,
    ordersRestartTime: row.orders_restart_time,
    restartTime: row.delivery_restart_time,
    roomNumber: row.pickup_room_number,
    wing: row.delivery_area,
    eta: row.delivery_eta,
    note: row.delivery_note,
  };
}

function startOfLocalDayIso() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return start.toISOString();
}

async function readOrderRows(customerId, sinceIso = null) {
  const { rows } = await pool.query(
    `select o.id, o.display_id, o.status, o.total_rupees, o.payment, o.customer_name,
            o.campus, o.floor, o.block, o.room_number, o.delivery_area, o.created_at, o.delivered_at,
            coalesce(jsonb_agg(jsonb_build_object('name', i.product_name, 'quantity', i.quantity,
              'price', i.unit_price_rupees, 'subtotal', i.subtotal_rupees))
              filter (where i.id is not null), '[]'::jsonb) as items
       from public.orders o left join public.order_items i on i.order_id = o.id
      where ($1::uuid is null or o.customer_id = $1)
        and ($2::timestamptz is null or o.created_at >= $2)
      group by o.id order by o.created_at desc`,
    [customerId, sinceIso]
  );
  return rows.map((row) => ({
    id: row.display_id,
    createdAt: row.created_at,
    confirmedAt: row.created_at,
    deliveredAt: row.delivered_at,
    status: row.status,
    total: row.total_rupees,
    payment: row.payment,
    customerName: row.customer_name,
    campus: row.campus,
    floor: row.floor,
    block: row.block,
    roomNumber: row.room_number,
    wing: row.delivery_area,
    items: row.items,
  }));
}

async function handleDatabaseApi(request, response, pathname) {
  if (pathname === '/api/catalog' && request.method === 'GET') {
    const { rows } = await pool.query(
      'select id, name, category, price_rupees, stock, image_url, led_color from public.products where is_active order by sort_order, name'
    );
    return sendJson(response, 200, { products: rows.map(productForApp) });
  }

  if (pathname === '/api/store-settings' && request.method === 'GET') {
    const { rows } = await pool.query('select * from public.store_settings where id = 1');
    return sendJson(response, 200, { settings: rows[0] ? settingsForApp(rows[0]) : {} });
  }

  if (pathname === '/api/profile' && request.method === 'GET') {
    const customerId = customerCookie(request) || randomUUID();
    const { rows } = await pool.query(
      'select customer_name, campus, floor, block, room_number from public.customer_profiles where id = $1', [customerId]
    );
    const row = rows[0] || {};
    return sendJson(response, 200, {
      profile: { customerName: row.customer_name || '', campus: row.campus || '', floor: row.floor || '', block: row.block || '', roomNumber: row.room_number || '' },
    }, { 'Set-Cookie': customerCookieHeader(customerId) });
  }

  if (pathname === '/api/orders' && request.method === 'GET') {
    const customerId = customerCookie(request);
    if (!customerId) return sendJson(response, 200, { orders: [] });
    return sendJson(response, 200, { orders: await readOrderRows(customerId) });
  }

  if (pathname === '/api/orders' && request.method === 'DELETE') {
    if (rejectCrossOrigin(request, response)) return;
    const customerId = customerCookie(request);
    if (!customerId) return sendJson(response, 200, { deleted: 0 });
    let body = {};
    try { body = await readJson(request); } catch {}
    const beforeDate = body && body.before ? new Date(body.before) : new Date();
    const cutoff = Number.isFinite(beforeDate.getTime()) ? beforeDate.toISOString() : new Date().toISOString();
    const { rowCount } = await pool.query(
      'delete from public.orders where customer_id = $1 and created_at <= $2',
      [customerId, cutoff]
    );
    return sendJson(response, 200, { deleted: rowCount });
  }

  if (pathname === '/api/orders' && request.method === 'POST') {
    if (rejectCrossOrigin(request, response)) return;
    const customerId = customerCookie(request) || randomUUID();
    let body;
    try { body = await readJson(request); }
    catch { return sendJson(response, 400, { message: 'Order details could not be read.' }); }
    const customer = body && body.customer && typeof body.customer === 'object' ? body.customer : {};
    const items = Array.isArray(body && body.items) ? body.items : [];
    if (!String(customer.customerName || '').trim() || items.length < 1 || items.length > 40) {
      return sendJson(response, 400, { message: 'Add a customer name and at least one snack.' });
    }
    const { rows: settingRows } = await pool.query('select orders_available from public.store_settings where id = 1');
    if (settingRows[0] && !settingRows[0].orders_available) return sendJson(response, 409, { message: 'Orders are currently closed.' });
    let rows;
    try {
      ({ rows } = await pool.query(
        `select public.place_order($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb) as order`,
        [customerId, String(customer.customerName).trim().slice(0, 120), String(customer.campus || '').slice(0, 80),
          String(customer.floor || '').slice(0, 40), String(customer.block || '').slice(0, 40),
          String(customer.roomNumber || '').slice(0, 40), body.wing === 'Annex' ? 'Annex' : 'Noyyal', String(body.payment || '').slice(0, 80), JSON.stringify(items.map((item) => ({
            product_name: String(item.name || item.product_name || '').trim(), quantity: Number(item.quantity),
          })))]
      ));
    } catch (error) {
      if (error.code === 'P0001') return sendJson(response, 409, { message: 'A snack is unavailable or orders are closed. Refresh Stocks and try again.' });
      throw error;
    }
    const order = rows[0].order;
    return sendJson(response, 201, { order }, { 'Set-Cookie': customerCookieHeader(customerId) });
  }

  if (pathname.startsWith('/api/admin/') && !(await isAdmin(request))) return sendJson(response, 401, { message: 'Admin sign-in required.' });

  if (pathname === '/api/admin/data' && request.method === 'GET') {
    const [products, settings, orders] = await Promise.all([
      pool.query('select id, name, category, price_rupees, stock, image_url, led_color, is_active, sort_order from public.products order by sort_order, name'),
      pool.query('select * from public.store_settings where id = 1'),
      readOrderRows(null, startOfLocalDayIso()),
    ]);
    return sendJson(response, 200, {
      products: products.rows.map((row) => ({ ...productForApp(row), isActive: row.is_active, sortOrder: row.sort_order })),
      settings: settingsForApp(settings.rows[0] || {}),
      orders,
    });
  }

  if (pathname === '/api/admin/inventory' && request.method === 'PUT') {
    if (rejectCrossOrigin(request, response)) return;
    let body;
    try { body = await readJson(request, 27 * 1024 * 1024); } catch { return sendJson(response, 400, { message: 'Inventory data could not be read.' }); }
    if (!Array.isArray(body.products) || body.products.length > 200) return sendJson(response, 400, { message: 'Invalid inventory list.' });
    const client = await pool.connect();
    try {
      await client.query('begin');
      for (const [index, product] of body.products.entries()) {
        const name = String(product.name || '').trim();
        const categoryLabel = String(product.category || 'Namkeen').trim().toLowerCase();
        const category = ({ namkeen: 'Namkeen', biscuits: 'Biscuits', juice: 'Juice', chocolates: 'Chocolates' })[categoryLabel];
        const price = Number(product.price);
        const stock = Number(product.stock);
        const image = typeof product.image === 'string' ? product.image.trim() : '';
        const dataImage = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(image);
        const imageUrl = /^https?:\/\/\S+$/i.test(image) || /^\/(?!\/)\S*$/.test(image);
        const ledColor = typeof product.ledColor === 'string' ? product.ledColor.trim() : '';
        const validLedColor = !ledColor || (/^\d{1,3},\d{1,3},\d{1,3}$/.test(ledColor) && ledColor.split(',').every((n) => Number(n) >= 0 && Number(n) <= 255));
        if (!name || name.length > 120 || !category || !Number.isInteger(price) || price < 0 ||
            !Number.isInteger(stock) || stock < 0 || stock > 100000 ||
            image.length > 120000 || (image && !(dataImage || imageUrl)) || !validLedColor) {
          throw new Error('Invalid product fields.');
        }
        await client.query(
          `insert into public.products as current_product (name, category, price_rupees, stock, image_url, led_color, sort_order, is_active, updated_at)
           values ($1, $2, $3, $4, $5, $6, $7, true, now())
           on conflict (name) do update set category = excluded.category, price_rupees = excluded.price_rupees,
             stock = excluded.stock, image_url = coalesce(excluded.image_url, current_product.image_url),
             led_color = coalesce(excluded.led_color, current_product.led_color),
             sort_order = excluded.sort_order, is_active = true, updated_at = now()`,
          [name, category, price, stock, image || null, ledColor || null, (index + 1) * 10]
        );
      }
      const activeNames = body.products
        .map((product) => String(product?.name || '').trim().toLowerCase())
        .filter(Boolean);
      await client.query(
        'delete from public.products where not (lower(name) = any($1::text[]))',
        [activeNames]
      );
      await client.query('commit');
      return sendJson(response, 200, { published: true });
    } catch (error) {
      await client.query('rollback');
      return sendJson(response, 400, { message: error.code === '23514' ? 'Choose a valid product category.' : 'Inventory could not be saved.' });
    } finally { client.release(); }
  }

  if (pathname === '/api/admin/settings' && request.method === 'PUT') {
    if (rejectCrossOrigin(request, response)) return;
    let settings;
    try { settings = await readJson(request); } catch { return sendJson(response, 400, { message: 'Settings could not be read.' }); }
    const { rows } = await pool.query(
      `update public.store_settings set orders_available = $1, delivery_available = $2,
         orders_restart_time = $3, delivery_restart_time = $4, pickup_room_number = $5,
         updated_at = now() where id = 1 returning *`,
      [settings.ordersAvailable !== false, settings.deliveryAvailable !== false,
        String(settings.ordersRestartTime || '10:30 PM').slice(0, 40), String(settings.restartTime || '10:30 PM').slice(0, 40),
        String(settings.roomNumber || '').slice(0, 40)]
    );
    return sendJson(response, 200, { settings: settingsForApp(rows[0]) });
  }

  const deliveredMatch = pathname.match(/^\/api\/admin\/orders\/([A-Za-z0-9-]+)\/delivered$/);
  if (deliveredMatch && request.method === 'POST') {
    if (rejectCrossOrigin(request, response)) return;
    await pool.query('select public.set_order_delivered($1)', [deliveredMatch[1]]);
    return sendJson(response, 200, { delivered: true });
  }

  if (pathname === '/api/admin/products' && request.method === 'DELETE') {
    if (rejectCrossOrigin(request, response)) return;
    let body;
    try { body = await readJson(request); } catch { return sendJson(response, 400, { message: 'Product details could not be read.' }); }
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 120) return sendJson(response, 400, { message: 'Invalid product name.' });
    const { rowCount } = await pool.query('delete from public.products where lower(name) = lower($1)', [name]);
    if (!rowCount) return sendJson(response, 404, { message: 'Product not found.' });
    return sendJson(response, 200, { deleted: true, name });
  }

  return null;
}

function rejectCrossOrigin(request, response) {
  const origin = request.headers.origin;
  if (!origin) return false;
  try {
    if (new URL(origin).host === request.headers.host) return false;
  } catch {}
  sendJson(response, 403, { message: 'Request origin was not accepted.' });
  return true;
}

async function handleApi(request, response, pathname) {
  if (pathname === '/api/admin/session' && request.method === 'GET') {
    return await isAdmin(request)
      ? sendJson(response, 200, { authenticated: true })
      : sendJson(response, 401, { authenticated: false });
  }

  if (pathname === '/api/admin/login' && request.method === 'POST') {
    if (rejectCrossOrigin(request, response)) return;
    const limit = rateLimitFor(request);
    if (limit.blocked) {
      return sendJson(response, 429, { message: `Too many sign-in attempts. Try again in ${limit.retryAfter} seconds.` }, { 'Retry-After': String(limit.retryAfter) });
    }

    let credentials;
    try { credentials = await readJson(request); }
    catch {
      limit.entry.count++;
      return sendJson(response, 400, { message: 'Enter your email and password.' });
    }

    const email = typeof credentials.email === 'string' ? credentials.email.trim().toLowerCase() : '';
    const password = typeof credentials.password === 'string' ? credentials.password : '';
    if (!supabaseUrl || !supabaseSecretKey || !email || !/^\d{6}$/.test(password)) {
      limit.entry.count++;
      return sendJson(response, 401, { message: 'Email or password is incorrect.' });
    }

    let authResponse;
    try {
      authResponse = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: supabaseSecretKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
    } catch {
      return sendJson(response, 503, { message: 'Supabase Auth is temporarily unavailable.' });
    }
    const authData = await authResponse.json().catch(() => ({}));
    const userId = authData.user && authData.user.id;
    if (!authResponse.ok || !userId) {
      limit.entry.count++;
      return sendJson(response, 401, { message: 'Email or password is incorrect.' });
    }

    const { rowCount } = await pool.query(
      'select 1 from public.admin_users where user_id = $1 and is_active = true', [userId]
    );
    if (!rowCount) {
      limit.entry.count++;
      return sendJson(response, 401, { message: 'Email or password is incorrect.' });
    }

    loginAttempts.delete(limit.ip);
    const token = randomBytes(32).toString('base64url');
    const expiresAt = Date.now() + sessionLifetimeMs;
    sessions.set(token, { expiresAt, userId });
    const cookie = `munchbox_admin_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(sessionLifetimeMs / 1000)}${secureCookie ? '; Secure' : ''}`;
    return sendJson(response, 200, { authenticated: true }, { 'Set-Cookie': cookie });
  }

  if (pathname === '/api/admin/logout' && request.method === 'POST') {
    if (rejectCrossOrigin(request, response)) return;
    const session = currentSession(request);
    if (session) sessions.delete(session.token);
    return sendJson(response, 200, { authenticated: false }, { 'Set-Cookie': clearSessionCookie() });
  }

  if (pathname === '/api/catalog' || pathname === '/api/store-settings' || pathname === '/api/profile' || pathname === '/api/orders' ||
      pathname === '/api/admin/data' || pathname === '/api/admin/inventory' || pathname === '/api/admin/products' || pathname === '/api/admin/settings' ||
      /^\/api\/admin\/orders\/[A-Za-z0-9-]+\/delivered$/.test(pathname)) {
    return handleDatabaseApi(request, response, pathname);
  }

  if (pathname.startsWith('/api/admin/')) return sendJson(response, 404, { message: 'Admin API route not found.' });
  return sendJson(response, 404, { message: 'API route not found.' });
}

async function serveFile(request, response, pathname) {
  let decodedPath;
  try { decodedPath = decodeURIComponent(pathname); }
  catch { response.writeHead(400).end('Bad request'); return; }
  if (decodedPath.includes('\0') || decodedPath.split('/').some((part) => part.startsWith('.'))) {
    response.writeHead(404).end('Not found');
    return;
  }

  const route = decodedPath === '/' ? '/' : decodedPath.replace(/\/$/, '');
  const relativePath = reactRoutes.has(route) ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const filePath = path.resolve(root, relativePath);
  if (!filePath.startsWith(root + path.sep) || privateFiles.has(path.basename(filePath))) {
    response.writeHead(404).end('Not found');
    return;
  }
  if (protectedFiles.has(route) && !(await isAdmin(request))) {
    response.writeHead(302, { Location: '/admin-login.html', 'Cache-Control': 'no-store' }).end();
    return;
  }
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404).end('Not found');
    return;
  }
  const contentType = mimeTypes[path.extname(filePath).toLowerCase()];
  if (!contentType) { response.writeHead(404).end('Not found'); return; }
  response.writeHead(200, {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'Cache-Control': path.extname(filePath) === '.html' ? 'no-store' : 'no-cache'
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(filePath).pipe(response);
}

const server = createServer(async function (request, response) {
  let pathname;
  try { pathname = new URL(request.url, `http://${request.headers.host || 'localhost'}`).pathname; }
  catch { response.writeHead(400).end('Bad request'); return; }

  if (pathname.startsWith('/api/')) {
    try { await handleApi(request, response, pathname); }
    catch (error) {
      console.error('API request failed:', error.code || error.name);
      if (!response.headersSent) sendJson(response, 500, { message: 'The request could not be completed.' });
      else response.end();
    }
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed');
    return;
  }
  await serveFile(request, response, pathname);
});

server.listen(port, '127.0.0.1', function () {
  console.log(`MUNCHBOX running at http://127.0.0.1:${port}`);
});
