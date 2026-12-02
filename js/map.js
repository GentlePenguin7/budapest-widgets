// Thin wrapper around Leaflet (vendored in /vendor/leaflet, loaded as a global `L`).

import { CATEGORIES } from './places.js';
import { esc, hasCoords } from './util.js';

const CENTER = [47.4979, 19.0594];
// Standard OpenStreetMap tiles (no API key). Dark mode darkens them with a CSS filter.
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const pinIcon = (p, label) => {
  const c = CATEGORIES[p.cat] || CATEGORIES.food;
  return L.divIcon({
    className: 'pin-wrap',
    html: `<span class="pin${p.approx ? ' approx' : ''}${typeof p.szisi === 'string' ? ' szisi' : ''}" style="--c:${c.color}">${label ? `<b>${esc(label)}</b>` : c.emoji}${typeof p.szisi === 'string' ? '<img class="pin-seal" src="icons/szisi-seal-64.png" alt="">' : ''}</span>`,
    iconSize: typeof p.szisi === 'string' ? [36, 36] : [30, 30],
    iconAnchor: typeof p.szisi === 'string' ? [18, 18] : [15, 15],
  });
};
const homeIcon = () => L.divIcon({ className: 'pin-wrap', html: '<span class="pin home">🏠</span>', iconSize: [34, 34], iconAnchor: [17, 17] });
const meIcon = () => L.divIcon({ className: 'pin-wrap', html: '<span class="me-dot"></span>', iconSize: [20, 20], iconAnchor: [10, 10] });

export function createMap(el) {
  if (!window.L) {
    el.innerHTML = '<p class="map-fallback">Map unavailable offline. The list below still works.</p>';
    return null;
  }
  const map = L.map(el, { zoomControl: false, attributionControl: true, tap: true }).setView(CENTER, 14);
  L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);

  const placeLayer = L.layerGroup().addTo(map);
  const routeLayer = L.layerGroup().addTo(map);
  let homeMarker = null;
  let meMarker = null;
  let picking = null;
  let lastBounds = [];
  let lastKey = '';

  map.on('click', (e) => {
    if (!picking) return;
    const cb = picking;
    picking = null;
    el.classList.remove('picking');
    cb({ lat: +e.latlng.lat.toFixed(6), lon: +e.latlng.lng.toFixed(6) });
  });

  // Leaflet needs a nudge when its container was hidden (tab switches).
  const ro = new ResizeObserver(() => map.invalidateSize());
  ro.observe(el);

  return {
    leaflet: map,

    /** Show places as pins. `numbered` puts 1, 2, 3… on them and draws a dashed line between them. */
    setPlaces(places, onClick, { numbered = false } = {}) {
      // Same pins as last time? Leave them alone (no flicker, no replayed drop-in).
      const key = (numbered ? 'n:' : '') + places.map((p) => p.id).join(',');
      if (key === lastKey) return;
      lastKey = key;
      placeLayer.clearLayers();
      routeLayer.clearLayers();
      const pts = [];
      places.filter(hasCoords).forEach((p, i) => {
        const icon = pinIcon(p, numbered ? String(places.indexOf(p) + 1) : '');
        icon.options.html = icon.options.html.replace('style="', `style="animation-delay:${Math.min(i, 40) * 18}ms;`);
        const m = L.marker([p.lat, p.lon], {
          icon,
          title: typeof p.szisi === 'string' ? `${p.name} · Szisi approved` : p.name,
          riseOnHover: true,
          zIndexOffset: typeof p.szisi === 'string' ? 400 : 0,
        });
        m.on('click', () => onClick(p.id));
        m.addTo(placeLayer);
        pts.push([p.lat, p.lon]);
      });
      if (numbered && pts.length > 1) L.polyline(pts, { className: 'route-line', weight: 3, dashArray: '6 8' }).addTo(routeLayer);
      lastBounds = pts;
    },

    setHome(trip) {
      if (homeMarker) homeMarker.remove();
      homeMarker = hasCoords(trip) ? L.marker([trip.lat, trip.lon], { icon: homeIcon(), title: 'Home', zIndexOffset: 500 }).addTo(map) : null;
    },

    setMe(pos) {
      if (!pos) return;
      if (!meMarker) meMarker = L.marker([pos.lat, pos.lon], { icon: meIcon(), zIndexOffset: 1000, interactive: false }).addTo(map);
      else meMarker.setLatLng([pos.lat, pos.lon]);
    },

    fit({ includeHome = true } = {}) {
      const pts = [...lastBounds];
      if (includeHome && homeMarker) pts.push(homeMarker.getLatLng());
      if (pts.length === 1) map.setView(pts[0], 16);
      else if (pts.length) map.fitBounds(pts, { padding: [36, 36], maxZoom: 16 });
      else map.setView(CENTER, 13);
    },

    focus(p) {
      if (hasCoords(p)) map.setView([p.lat, p.lon], Math.max(map.getZoom(), 16));
    },

    pick(cb) {
      picking = cb;
      el.classList.add('picking');
    },
    cancelPick() {
      picking = null;
      el.classList.remove('picking');
    },
  };
}
