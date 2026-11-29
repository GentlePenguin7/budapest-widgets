// Little moments of joy. Everything here is skipped when the phone asks for reduced motion.

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let layer = null;
/** Topmost visible surface: the celebration, an open sheet, or the page. */
const host = () =>
  document.querySelector('#celebrate.show') || [...document.querySelectorAll('dialog[open]')].pop() || document.body;

function fxLayer() {
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'fx-layer';
    layer.setAttribute('aria-hidden', 'true');
  }
  const h = host();
  if (layer.parentNode !== h) h.append(layer);
  return layer;
}

export function centerOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Particles flying out from a point (hearts, sparkles, coins…). */
export function burst(at, glyphs = ['♥'], { count = 8, spread = 48, color = '' } = {}) {
  if (reduced() || !at) return;
  const L = fxLayer();
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.6;
    const d = spread * (0.6 + Math.random() * 0.6);
    const s = document.createElement('span');
    s.className = 'fx-p';
    s.textContent = glyphs[i % glyphs.length];
    s.style.cssText = `left:${at.x}px;top:${at.y}px;--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px;--r:${((Math.random() - 0.5) * 90).toFixed(0)}deg;${color ? `color:${color};` : ''}`;
    s.addEventListener('animationend', () => s.remove(), { once: true });
    L.append(s);
  }
}

/** A label that floats up and fades ("+1 🍷"). */
export function floatUp(at, text) {
  if (reduced() || !at) return;
  const s = document.createElement('span');
  s.className = 'fx-float';
  s.textContent = text;
  s.style.cssText = `left:${at.x}px;top:${at.y}px`;
  s.addEventListener('animationend', () => s.remove(), { once: true });
  fxLayer().append(s);
}

/** Bounce whatever matches `selector` after the next render. */
export function pop(selector) {
  if (reduced()) return;
  requestAnimationFrame(() =>
    document.querySelectorAll(selector).forEach((el) => {
      el.classList.remove('fx-pop');
      void el.offsetWidth;
      el.classList.add('fx-pop');
    }),
  );
}

export function haptic(ms = 8) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}

/** Animate a number from 0 to its value. */
export function countUp(el, to, ms = 700) {
  if (reduced() || !el || !(to > 1)) return;
  const start = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - start) / ms);
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(step);
  };
  el.textContent = '0';
  requestAnimationFrame(step);
}

/** Confetti in tram yellow and the colours of the Hungarian flag. */
export function confetti(count = 150) {
  if (reduced()) return;
  const c = document.createElement('canvas');
  c.className = 'fx-confetti';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = innerWidth;
  const H = innerHeight;
  c.width = W * dpr;
  c.height = H * dpr;
  host().append(c);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const colors = ['#FFC72C', '#D9412E', '#2F8F5B', '#F6F3EC', '#4FA3C7'];
  const ps = Array.from({ length: count }, () => ({
    x: W / 2 + (Math.random() - 0.5) * 120,
    y: H * 0.38,
    vx: (Math.random() - 0.5) * 13,
    vy: -Math.random() * 13 - 4,
    w: 6 + Math.random() * 6,
    h: 3 + Math.random() * 4,
    r: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.4,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  const life = 2600;
  const frame = (t) => {
    const age = t - t0;
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = Math.max(0, 1 - age / life);
    for (const p of ps) {
      p.vy += 0.32;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (age < life) requestAnimationFrame(frame);
    else c.remove();
  };
  requestAnimationFrame(frame);
}

/** Full-screen "Achievement unlocked" moment. Tap anywhere to dismiss. */
export function celebrate({ emoji, title, sub }) {
  const o = document.getElementById('celebrate');
  if (!o) return;
  o.querySelector('.celebrate-emoji').textContent = emoji;
  o.querySelector('h2').textContent = title;
  o.querySelector('.celebrate-sub').textContent = sub || '';
  clearTimeout(o._hide);
  clearTimeout(o._auto);
  // A popover sits in the top layer, above any open sheet.
  const popover = typeof o.showPopover === 'function';
  if (popover) {
    if (!o.matches(':popover-open')) o.showPopover();
  } else o.hidden = false;
  o.classList.remove('show');
  void o.offsetWidth;
  o.classList.add('show');
  confetti();
  haptic([12, 40, 12]);
  const close = () => {
    o.classList.remove('show');
    o._hide = setTimeout(() => (popover ? o.matches(':popover-open') && o.hidePopover() : (o.hidden = true)), 250);
  };
  o.onclick = close;
  o._auto = setTimeout(close, 2800);
}
