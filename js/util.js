// Small helpers shared by every module.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape any value before putting it inside an HTML template string. */
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const nf0 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const huf = (n) => `${nf0.format(Math.round(n))} Ft`;
export const eur = (n) => `€${nf2.format(n)}`;

/** Straight-line distance in metres. */
export function distance(a, b) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const fmtDistance = (m) => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`);

/** Rough walking time: straight line × 1.3 for streets, ~80 m per minute. */
export const walkMinutes = (m) => Math.max(1, Math.round((m * 1.3) / 80));

export const hasCoords = (p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lon);

export const mapsSearchUrl = (p) =>
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.query || `${p.name}, Budapest`);

export const mapsDirUrl = (destination, mode = 'walking') =>
  'https://www.google.com/maps/dir/?api=1&travelmode=' + mode + '&destination=' + encodeURIComponent(destination);

/** Multi-stop walking route (Google allows up to 9 waypoints). */
export function mapsRouteUrl(stops) {
  const q = stops.map((p) => p.query || `${p.name}, Budapest`);
  const url = new URL('https://www.google.com/maps/dir/');
  url.searchParams.set('api', '1');
  url.searchParams.set('travelmode', 'walking');
  url.searchParams.set('origin', q[0]);
  url.searchParams.set('destination', q[q.length - 1]);
  if (q.length > 2) url.searchParams.set('waypoints', q.slice(1, -1).slice(0, 9).join('|'));
  return url.toString();
}

/* ---------- dates (all trip dates are plain YYYY-MM-DD strings) ---------- */

export const isIsoDate = (v) =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(v + 'T00:00:00Z')) &&
  new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;

export const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);

/** Today as YYYY-MM-DD in local time. `?today=2026-12-11` in the URL overrides it for testing. */
export function todayIso() {
  const forced = new URLSearchParams(location.search).get('today');
  if (isIsoDate(forced)) return forced;
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const fmt = (opts) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...opts });
export const fmtDayShort = (iso) => fmt({ weekday: 'short', day: 'numeric' }).format(new Date(iso + 'T00:00:00Z'));
export const fmtDayLong = (iso) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso + 'T00:00:00Z'));
export const fmtDayMid = (iso) => fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso + 'T00:00:00Z'));

/* ---------- UI bits ---------- */

let toastTimer;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function readFile(file) {
  return new Promise((resolve, reject) => {
    if (file.size > 2_000_000) return reject(new Error('That file is too big to be a trip backup.'));
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('Could not read the file.'));
    r.readAsText(file);
  });
}
