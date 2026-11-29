// Hand-drawn Budapest skyline as inline SVG: Buda Castle, Matthias spire, Chain Bridge,
// Parliament, the Danube and a little yellow tram on the quay.
// Changes with the time of day and the weather. Animations live in app.css (.sk-*).

const PALETTES = {
  dawn: { sky: ['#F3A99A', '#FCE6D0'], hills: '#B48A93', city: '#86697B', river: '#E5AE9F', quay: '#3A2F3F', sun: '#FFD3A1', glint: '#FFF3E4' },
  day: { sky: ['#8CC9EA', '#EAF5F6'], hills: '#83A692', city: '#5A6D7C', river: '#79B0CF', quay: '#2B3340', sun: '#FFE38A', glint: '#FFFFFF' },
  dusk: { sky: ['#3F3A78', '#F28C6B'], hills: '#4A3F66', city: '#332C50', river: '#B86E88', quay: '#1D1930', sun: '#FFB36B', glint: '#FFD9A8' },
  night: { sky: ['#0A1029', '#28326A'], hills: '#1A2146', city: '#111735', river: '#1B2752', quay: '#0A0E20', sun: '#F4EFD8', glint: '#FFD66B' },
};

/** Small deterministic random so the stars don't jump around on every render. */
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const TRAM = (lit) => `
  <rect x="0" y="0" width="46" height="12" rx="3" fill="#FFC72C"/>
  <rect x="0" y="8.5" width="46" height="3.5" rx="1.5" fill="#000" opacity=".18"/>
  <g fill="${lit ? '#FFF1BF' : '#1E2430'}" opacity="${lit ? 1 : 0.8}">
    <rect x="3" y="2.5" width="6" height="4.5" rx="1"/><rect x="11.5" y="2.5" width="6" height="4.5" rx="1"/>
    <rect x="20" y="2.5" width="6" height="4.5" rx="1"/><rect x="28.5" y="2.5" width="6" height="4.5" rx="1"/>
    <rect x="37" y="2.5" width="6" height="4.5" rx="1"/>
  </g>
  <path d="M20 0 L23 -5 L26 0" fill="none" stroke="#1E2430" stroke-width="1"/>
  <circle cx="9" cy="13" r="1.8" fill="#1E2430"/><circle cx="37" cy="13" r="1.8" fill="#1E2430"/>`;

/**
 * @param {{ phase: 'dawn'|'day'|'dusk'|'night', weather?: 'snow'|'rain'|'cloud'|'' }} opts
 */
export function skylineSVG({ phase = 'day', weather = '' } = {}) {
  const p = PALETTES[phase] || PALETTES.day;
  const night = phase === 'night';
  const r = rng(7);
  const id = `sk${phase}`;

  const stars = night
    ? Array.from({ length: 26 }, (_, i) => {
        const x = (r() * 400).toFixed(1);
        const y = (r() * 92).toFixed(1);
        const rad = (0.5 + r() * 0.9).toFixed(2);
        return `<circle class="sk-star" cx="${x}" cy="${y}" r="${rad}" fill="#fff" style="animation-delay:${(i * 0.37) % 3}s"/>`;
      }).join('')
    : '';

  let orb = '';
  const wet = weather === 'snow' || weather === 'rain';
  if (!wet) {
    if (night)
      orb = `<circle cx="330" cy="36" r="26" fill="url(#${id}g)" opacity=".5"/><circle cx="330" cy="36" r="10" fill="${p.sun}"/><circle cx="335" cy="32" r="9" fill="${p.sky[0]}"/>`;
    else if (phase === 'day') orb = `<circle cx="322" cy="40" r="38" fill="url(#${id}g)"/><circle cx="322" cy="40" r="14" fill="${p.sun}"/>`;
    else if (phase === 'dawn') orb = `<circle cx="62" cy="92" r="40" fill="url(#${id}g)"/><circle cx="62" cy="92" r="17" fill="${p.sun}"/>`;
    else orb = `<circle cx="128" cy="98" r="46" fill="url(#${id}g)"/><circle cx="128" cy="98" r="19" fill="${p.sun}"/>`;
  }

  const cloudFill = night ? '#3A4470' : phase === 'dusk' ? '#F6C1B0' : '#FFFFFF';
  const cloudOpacity = night ? 0.5 : phase === 'dusk' ? 0.55 : 0.85;
  const cloud = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="20" ry="7"/><ellipse cx="-10" cy="-4" rx="11" ry="7"/><ellipse cx="8" cy="-6" rx="13" ry="9"/></g>`;
  const clouds =
    (!night || weather) &&
    `<g class="sk-cloud" fill="${cloudFill}" opacity="${cloudOpacity}">${cloud(70, 34, 1)}${cloud(250, 22, 0.8)}${
      weather ? cloud(170, 40, 1.2) + cloud(360, 50, 1) + cloud(20, 58, 0.9) : ''
    }</g>`;

  // Parliament roof spires, skipping the dome.
  const spires = [];
  for (let x = 286; x <= 386; x += 8) if (x < 322 || x > 350) spires.push(`<path d="M${x} 99 L${x + 2} 89 L${x + 4} 99Z"/>`);

  const windows = night
    ? `<g fill="#FFD66B">${Array.from({ length: 22 }, (_, i) => {
        const x = 286 + (i % 11) * 9.5;
        const y = i < 11 ? 103 : 110;
        return `<rect class="sk-win" x="${x}" y="${y}" width="2.6" height="3" style="animation-delay:${(i * 0.9) % 5}s"/>`;
      }).join('')}${Array.from({ length: 8 }, (_, i) => `<rect class="sk-win" x="${52 + i * 10.5}" y="84" width="2.4" height="3" style="animation-delay:${(i * 1.3) % 5}s"/>`).join('')}</g>`
    : '';

  const lamps = [30, 130, 230, 330]
    .map(
      (x) => `<rect x="${x}" y="140" width="1.6" height="16" fill="${p.quay}"/>
        ${night ? `<circle cx="${x + 0.8}" cy="140" r="9" fill="url(#${id}l)"/>` : ''}
        <circle cx="${x + 0.8}" cy="140" r="2.2" fill="${night ? '#FFE39A' : p.quay}"/>`,
    )
    .join('');

  const precip =
    weather === 'snow'
      ? Array.from({ length: 36 }, () => {
          const x = (r() * 420).toFixed(0);
          return `<circle class="sk-flake" cx="${x}" cy="0" r="${(0.9 + r() * 1.2).toFixed(1)}" fill="#fff" style="animation-duration:${(5 + r() * 5).toFixed(1)}s;animation-delay:-${(r() * 9).toFixed(1)}s"/>`;
        }).join('')
      : weather === 'rain'
        ? Array.from({ length: 34 }, () => {
            const x = (r() * 420).toFixed(0);
            return `<path class="sk-rain" d="M${x} 0 l-2 7" stroke="#DCE8F5" stroke-width=".8" opacity=".7" style="animation-duration:${(0.7 + r() * 0.5).toFixed(2)}s;animation-delay:-${r().toFixed(2)}s"/>`;
          }).join('')
        : '';

  const label = { dawn: 'at dawn', day: 'by day', dusk: 'at dusk', night: 'at night' }[phase];
  return `<svg class="skyline sk-${phase}" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Budapest skyline ${label}${weather === 'snow' ? ', snowing' : weather === 'rain' ? ', raining' : ''}">
  <defs>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient>
    <radialGradient id="${id}g"><stop offset="0" stop-color="${p.sun}" stop-opacity=".9"/><stop offset="1" stop-color="${p.sun}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}l"><stop offset="0" stop-color="#FFD66B" stop-opacity=".55"/><stop offset="1" stop-color="#FFD66B" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="400" height="170" fill="url(#${id}s)"/>
  ${stars}${orb}${clouds || ''}
  <path d="M0 102 C28 84 58 78 92 84 C122 89 142 86 168 96 C192 105 210 108 238 120 L238 170 L0 170 Z" fill="${p.hills}"/>
  <g fill="${p.city}">
    <rect x="46" y="76" width="94" height="22"/><rect x="40" y="82" width="8" height="16"/><rect x="138" y="82" width="8" height="16"/>
    <rect x="80" y="64" width="30" height="13"/><path d="M82 64 Q95 44 108 64 Z"/><rect x="93.5" y="42" width="3" height="8"/>
    <rect x="152" y="72" width="12" height="22"/><path d="M152 72 L158 44 L164 72 Z"/>
    <path d="M236 119 L400 113 L400 124 L236 124 Z"/>
    <rect x="282" y="99" width="108" height="20"/><rect x="275" y="105" width="8" height="14"/><rect x="389" y="105" width="8" height="14"/>
    <rect x="325" y="86" width="24" height="15"/><path d="M325 86 Q337 64 349 86 Z"/><path d="M335.5 70 L337 50 L338.5 70 Z"/>
    ${spires.join('')}
  </g>
  ${windows}
  <rect x="0" y="122" width="400" height="48" fill="${p.river}"/>
  <g class="sk-shimmer" stroke="${p.glint}" stroke-width="1.2" stroke-linecap="round" opacity=".55">
    <path d="M24 131 h22"/><path d="M110 139 h30" style="animation-delay:-1s"/><path d="M206 133 h18" style="animation-delay:-2s"/>
    <path d="M296 141 h26" style="animation-delay:-.5s"/><path d="M56 148 h16" style="animation-delay:-3s"/><path d="M246 150 h20" style="animation-delay:-1.5s"/>
  </g>
  <g fill="${p.city}" stroke="${p.city}">
    <rect x="166" y="115" width="142" height="3" stroke="none"/>
    <path stroke="none" d="M194 128 V90 h16 v38 h-4 v-20 a4 4 0 0 0 -8 0 v20 Z"/>
    <path stroke="none" d="M258 128 V90 h16 v38 h-4 v-20 a4 4 0 0 0 -8 0 v20 Z"/>
    <path d="M166 110 Q182 98 202 90 Q235 114 266 90 Q286 98 308 110" fill="none" stroke-width="1.6"/>
  </g>
  <rect x="0" y="156" width="400" height="14" fill="${p.quay}"/>
  <rect x="0" y="154" width="400" height="1.2" fill="${p.quay}" opacity=".6"/>
  ${lamps}
  <g class="sk-tram"><g transform="translate(0 141)">${TRAM(night || phase === 'dusk')}</g></g>
  ${precip}
</svg>`;
}

/** Same little tram, for the splash screen and the tram-line marker. */
export const tramSVG = (cls = '') =>
  `<svg class="${cls}" viewBox="-2 -7 50 23" aria-hidden="true">${TRAM(false)}</svg>`;
