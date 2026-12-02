import { CATEGORIES, GUIDE_URL } from './places.js';
import { GOOD_TO_KNOW, AVOID } from './guide.js';
import * as S from './store.js';
import { createMap } from './map.js';
import { hoursStatus, openLate, prettyHours, budapestNow } from './hours.js';
import { getWeather, refreshWeather, describe, isWet, sunTimes, toMinutes } from './weather.js';
import { encodeShare, decodeShare, shareLink, shareCodeFromHash } from './share.js';
import { PHRASE_GROUPS, PRONUNCIATION, LORE } from './phrases.js';
import { skylineSVG, tramSVG } from './skyline.js';
import { burst, floatUp, pop, haptic, countUp, confetti, celebrate, centerOf } from './fx.js';

// Only touch the DOM when a section's HTML actually changed: keeps animations from replaying
// on every re-render and saves work on the phone.
Object.defineProperty(Element.prototype, 'smartHTML', {
  set(html) {
    if (this.__html !== html) {
      this.innerHTML = html;
      this.__html = html;
    }
  },
});
import {
  $, $$, esc, uid, huf, eur, distance, fmtDistance, walkMinutes, hasCoords,
  mapsDirUrl, mapsRouteUrl, todayIso, daysBetween, fmtDayShort, fmtDayLong, fmtDayMid,
  toast, download, readFile,
} from './util.js';

/* ======================================================================
   UI state (not saved; resets on reload)
   ====================================================================== */

const TABS = ['today', 'explore', 'plan', 'kit', 'trip'];
const ui = {
  tab: 'today',
  cat: 'all',
  q: '',
  show: 'all',
  near: false,
  openNow: false,
  openLate: false,
  guide: false,
  szisi: false,
  heroFresh: true, // count the hero number up next time Today shows
  tipShift: 0,
  day: null, // selected plan day (null = pick a sensible default)
  sheetId: null,
  fromHuf: true,
  mood: 'any',
  lastPick: null,
  me: null, // { lat, lon } once location is shared
};

const MOODS = [
  { key: 'any', emoji: '✨', label: 'Anything', cats: null },
  { key: 'hungry', emoji: '🍲', label: 'Hungry', cats: ['food', 'brunch', 'breakfast'] },
  { key: 'caffeine', emoji: '☕', label: 'Caffeine', cats: ['coffee', 'breakfast', 'brunch'] },
  { key: 'thirsty', emoji: '🍻', label: 'Thirsty', cats: ['bars', 'beer', 'cocktails'] },
  { key: 'party', emoji: '🪩', label: 'Party', cats: ['clubs', 'bars'] },
  { key: 'soak', emoji: '♨️', label: 'Soak', cats: ['baths'] },
  { key: 'culture', emoji: '🏛️', label: 'Culture', cats: ['culture'] },
  { key: 'festive', emoji: '🎄', label: 'Festive', cats: ['christmas', 'winter'] },
];

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let exploreMap = null;
let planMap = null;

/* ======================================================================
   Small helpers
   ====================================================================== */

const cat = (p) => CATEGORIES[p.cat] || CATEGORIES.food;
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const distTo = (p) => (ui.me && hasCoords(p) ? distance(ui.me, p) : null);
const walkText = (m) => `${fmtDistance(m)} · ${walkMinutes(m)} min walk`;
const homeQuery = () => [S.state.trip.name, S.state.trip.address].filter(Boolean).join(', ');
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const knownClosed = (p) => hoursStatus(p)?.open === false;
const isSzisi = (p) => typeof p.szisi === 'string';

/** Szisi's seal of approval artwork (icons/szisi-seal-*.png). */
const SEAL = `<img class="seal" src="icons/szisi-seal-192.png" alt="Szisi's seal of approval" width="96" height="96">`;
const SEAL_SMALL = `<img class="seal-sm" src="icons/szisi-seal-64.png" alt="" width="32" height="32">`;

/** Run a state change and toast any achievement it unlocks (or `fallback`). */
function withAchievements(change, fallback) {
  const before = new Set(S.ACHIEVEMENTS.filter((a) => S.achievementStatus(a)).map((a) => a.key));
  change();
  const fresh = S.ACHIEVEMENTS.find((a) => S.achievementStatus(a) && !before.has(a.key));
  if (fresh) celebrate({ emoji: fresh.emoji, title: fresh.title, sub: fresh.how });
  else toast(fallback);
}

function hoursBadge(p) {
  const st = hoursStatus(p);
  if (!st) return '';
  return `<span class="hours-badge ${st.open ? (st.soon ? 'soon' : 'open') : 'closed'}">${esc(st.label)}</span>`;
}

function dayLabel(i, { long = false } = {}) {
  const d = S.dayDate(i);
  if (!d) return `Day ${i + 1}`;
  return long ? fmtDayLong(d) : fmtDayShort(d);
}

/** Which plan day makes sense right now: today during the trip, otherwise day 1. */
function defaultDay() {
  const i = S.dayIndexFor(todayIso());
  return i >= 0 ? i : 0;
}

function tripPhase() {
  const { start, end } = S.state.trip;
  const today = todayIso();
  if (!start) return { phase: 'unset' };
  if (today < start) return { phase: 'before', daysTo: daysBetween(today, start) };
  if (!end || today <= end) return { phase: 'during', index: daysBetween(start, today) };
  return { phase: 'after' };
}

/* ======================================================================
   Tabs
   ====================================================================== */

function setTab(tab, { scroll = true } = {}) {
  if (!TABS.includes(tab)) tab = 'today';
  if (tab === 'today' && ui.tab !== 'today') ui.heroFresh = true;
  ui.tab = tab;
  for (const t of TABS) $('#' + t).hidden = t !== tab;
  $$('.tabbar button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === tab ? 'page' : 'false'));
  if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
  if (scroll) window.scrollTo({ top: 0 });

  if (tab === 'explore' && !exploreMap) {
    exploreMap = createMap($('#exploreMap'));
    renderExplore();
    // Start on the Pest core (or home), where most places are. ⤢ shows everything.
    const t = S.state.trip;
    exploreMap?.leaflet.setView(hasCoords(t) ? [t.lat, t.lon] : [47.4985, 19.0605], 14);
  }
  if (tab === 'plan' && !planMap) {
    planMap = createMap($('#planMap'));
  }
  render();
}

/* ======================================================================
   TODAY
   ====================================================================== */

const hashStr = (str) => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const pickDaily = (arr) => arr[hashStr(todayIso()) % arr.length];
const LINES_BEFORE = ['Start saving places.', 'Pálinka training starts now.', 'Pack layers. And earplugs.', 'Practise saying egészségedre.', 'Stretch. The baths are waiting.'];
const LINES_DURING = ['Go make some decisions.', 'Hydrate between pálinkas.', 'The baths are calling.', 'Take a tram. Any tram.', 'Lángos for breakfast is allowed.'];
const SNOW = [71, 73, 75, 77, 85, 86];

function tipPool() {
  return [
    ...S.allPlaces().filter((p) => p.szisi).map((p) => ({ text: p.szisi, place: p, szisi: true })),
    ...S.allPlaces().filter((p) => p.tip).map((p) => ({ text: p.tip, place: p })),
    ...GOOD_TO_KNOW.flatMap((sec) => sec.items.map((t) => ({ text: t, icon: sec.icon }))),
  ];
}

/** dawn / day / dusk / night in Budapest right now. */
function skyPhase() {
  const m = budapestNow().min;
  const sun = sunTimes(todayIso());
  const rise = toMinutes(sun.sunrise);
  const set = toMinutes(sun.sunset);
  if (m < rise - 40 || m > set + 50) return 'night';
  if (m < rise + 50) return 'dawn';
  if (m > set - 50) return 'dusk';
  return 'day';
}

function greeting() {
  const h = Math.floor(budapestNow().min / 60);
  if (h < 5 || h >= 22) return ['Jó éjszakát!', 'good night'];
  if (h < 9) return ['Jó reggelt!', 'good morning'];
  if (h < 18) return ['Jó napot!', 'good day'];
  return ['Jó estét!', 'good evening'];
}

function nowWeather() {
  const hour = String(Math.floor(budapestNow().min / 60)).padStart(2, '0');
  return getWeather()?.hours?.[`${todayIso()}T${hour}:00`] || null;
}

function renderBanner() {
  const box = $('#banner');
  const phase = skyPhase();
  const cur = nowWeather();
  const code = cur?.code ?? -1;
  const weather = SNOW.includes(code) ? 'snow' : code >= 51 ? 'rain' : [3, 45, 48].includes(code) ? 'cloud' : '';
  const key = `${phase}|${weather}`;
  if (box.__key !== key) {
    box.innerHTML = skylineSVG({ phase, weather }) + `<div class="banner-top"><span class="greet"></span><span class="wx-chip"></span></div>`;
    box.__key = key;
    box.dataset.phase = phase;
  }
  const [hu, en] = greeting();
  box.querySelector('.greet').smartHTML = `<span lang="hu">${esc(hu)}</span> <small>${esc(en)}</small>`;
  box.querySelector('.wx-chip').smartHTML = cur
    ? `<span aria-hidden="true">${describe(cur.code).emoji}</span> ${Math.round(cur.temp)}° <small>Budapest now</small>`
    : '<small>Budapest</small>';
}

function renderToday() {
  const t = S.state.trip;
  const ph = tripPhase();
  const len = S.tripLength();

  renderBanner();

  // Hero
  let big = '';
  let sub = '';
  if (ph.phase === 'unset') {
    big = `<h1 class="hero-title">Let's get<br>lost<span class="dot">.</span></h1>`;
    sub = `<p class="hero-sub">Two friends. One city. Questionable decisions. Add your dates and where you're staying to switch this screen on.</p>
      <div class="btn-row"><button class="btn primary" data-action="settings">Add trip details</button><button class="btn" data-action="import">Import trip file</button></div>`;
  } else if (ph.phase === 'before') {
    big =
      ph.daysTo === 1
        ? `<h1 class="hero-title">Tomorrow<span class="dot">.</span></h1>`
        : `<h1 class="hero-title"><span class="hero-num">${ph.daysTo}</span> days to go<span class="dot">.</span></h1>`;
    sub = `<p class="hero-sub">${t.end ? `${fmtDayMid(t.start)} → ${fmtDayMid(t.end)} · ${plural(len, 'day')}` : `From ${fmtDayMid(t.start)}`}. ${pickDaily(LINES_BEFORE)}</p>`;
  } else if (ph.phase === 'during') {
    big = `<h1 class="hero-title">Day <span class="hero-num">${ph.index + 1}</span>${len ? ` <small>of ${len}</small>` : ''}</h1>`;
    sub = `<p class="hero-sub">${fmtDayLong(todayIso())}. ${ph.index === len - 1 ? 'Last day. Make it count.' : pickDaily(LINES_DURING)}</p>`;
  } else {
    big = `<h1 class="hero-title">That's a wrap<span class="dot">.</span></h1>`;
    sub = `<p class="hero-sub">Budapest survived you. Check the Trip tab for the damage.</p>`;
  }

  // Tram-line timeline: one stop per trip day, and a little tram at today's stop
  let line = '';
  if (len) {
    const todayIdx = S.dayIndexFor(todayIso());
    const pos = ph.phase === 'before' ? 0 : ph.phase === 'after' ? 100 : ((todayIdx + 0.5) / len) * 100;
    line = `<div class="tramwrap"><ol class="tramline" aria-label="Trip days">${Array.from({ length: len }, (_, i) => {
      const n = S.state.days[i]?.items.length || 0;
      const state = i === todayIdx ? 'now' : todayIdx > i || ph.phase === 'after' ? 'past' : '';
      const f = getWeather()?.days?.[S.dayDate(i)];
      const wx = f ? `<em class="wx" title="${esc(describe(f.code).label)}">${describe(f.code).emoji} ${Math.round(f.max)}°</em>` : '';
      return `<li class="${state}" style="--i:${i}"><button data-day="${i}"><i></i><strong>${esc(dayLabel(i))}</strong><small>${n ? plural(n, 'stop') : 'free'}</small>${wx}</button></li>`;
    }).join('')}</ol><span class="tram-marker ${ph.phase}" style="--pos:${pos.toFixed(1)}%">${tramSVG('tm')}</span></div>`;
  }
  $('#todayHero').smartHTML = `<p class="kicker">${ph.phase === 'unset' ? 'The field guide' : 'Budapest · December'}</p>${big}${sub}${line}`;
  if (ui.heroFresh && ui.tab === 'today' && !$('#splash:not(.out)')) {
    ui.heroFresh = false;
    const num = $('#todayHero .hero-num');
    if (num) countUp(num, Number(num.textContent));
  }
  renderWeather(ph);

  // Home base
  const hasHome = t.name || t.address;
  const homeDist = ui.me && hasCoords(t) ? distance(ui.me, t) : null;
  $('#todayHome').smartHTML = hasHome
    ? `<article class="card home-card ticket">
        ${t.start && t.end ? `<span class="ticket-stamp" aria-hidden="true">Admit 2<small>${esc(fmtDayShort(t.start))}–${esc(fmtDayShort(t.end))}</small></span>` : ''}
        <div class="home-icon" aria-hidden="true">🏠</div>
        <div class="home-text">
          <p class="kicker">Home base${homeDist !== null ? ` · ${esc(walkText(homeDist))}` : ''}</p>
          <h2>${esc(t.name || 'Our place')}</h2>
          ${t.address ? `<p class="fine">${esc(t.address)}</p>` : ''}
        </div>
        <div class="btn-row">
          <a class="btn primary" href="${esc(mapsDirUrl(homeQuery()))}" target="_blank" rel="noopener">Take me home ↗</a>
          ${t.address ? `<button class="btn" data-action="copy-address">Copy address</button>` : ''}
        </div>
      </article>`
    : '';

  // Plan preview
  let planHtml = '';
  if (ph.phase === 'during' || ph.phase === 'before' || ph.phase === 'unset') {
    const i = ph.phase === 'during' ? Math.min(ph.index, S.state.days.length - 1) : 0;
    const day = S.state.days[i];
    const stops = day ? day.items.map(S.placeById).filter(Boolean) : [];
    const title = ph.phase === 'during' ? "Today's plan" : `First up · ${dayLabel(i)}`;
    planHtml = `<article class="card">
      <div class="card-head"><h2>${esc(title)}</h2><button class="text-btn" data-day="${i}">Edit</button></div>
      ${
        stops.length
          ? `<ol class="stops compact">${stops.map((p, n) => stopRow(p, n, { compact: true })).join('')}</ol>
             ${stops.length > 1 ? `<a class="btn wide" href="${esc(mapsRouteUrl(stops))}" target="_blank" rel="noopener">Walk the whole route ↗</a>` : ''}`
          : `<p class="empty">Nothing planned. Honestly, perfect. <button class="text-btn" data-day="${i}">Add a few stops</button></p>`
      }
      ${day?.note ? `<p class="day-note">${esc(day.note)}</p>` : ''}
    </article>`;
  }
  $('#todayPlan').smartHTML = planHtml;

  // Local wisdom of the day (rotates daily, "Another" cycles)
  const pool = tipPool();
  if (pool.length) {
    const tip = pool[(hashStr(todayIso()) + ui.tipShift) % pool.length];
    $('#todayTip').smartHTML = `<article class="card tip-card">
        <div class="card-head"><p class="kicker">${tip.szisi ? `${SEAL_SMALL} Szisi says` : '📖 Local wisdom · r/budapest'}</p><button class="text-btn" data-action="next-tip">Another</button></div>
        <p class="tip-text">${tip.place ? `<strong>${esc(tip.place.name)}.</strong> ` : tip.icon ? `<span aria-hidden="true">${tip.icon}</span> ` : ''}${tip.szisi ? `“${esc(tip.text)}”` : esc(tip.text)}</p>
        ${tip.place ? `<button class="chip" data-open="${esc(tip.place.id)}">${cat(tip.place).emoji} Open ${esc(tip.place.name)}</button>` : ''}
      </article>`;
  }

  // Progress strip
  const all = S.allPlaces();
  const done = all.filter((p) => S.mark(p.id).visited).length;
  const ach = S.ACHIEVEMENTS.filter((a) => S.achievementStatus(a)).length;
  $('#todayProgress').smartHTML = `<button class="progress-strip" data-tab="trip">
      <span><strong>${done}</strong>/${all.length} places done</span>
      <span><strong>${ach}</strong>/${S.ACHIEVEMENTS.length} achievements</span>
      <span class="progress"><i style="width:${Math.round((ach / S.ACHIEVEMENTS.length) * 100)}%"></i></span>
    </button>`;
}

const hm = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`);
const pad2 = (n) => String(n).padStart(2, '0');

/** Places worth suggesting when it's wet: indoor, not done, not known-closed. Saved and nearby first. */
function indoorIdeas(n = 3) {
  return S.allPlaces()
    .filter((p) => !p.outdoor && !S.mark(p.id).visited && !knownClosed(p))
    .map((p) => [p, (S.mark(p.id).saved ? -1e6 : 0) + (distTo(p) ?? 5000) - (hoursStatus(p)?.open ? 1000 : 0)])
    .sort((a, b) => a[1] - b[1])
    .slice(0, n)
    .map(([p]) => p);
}

function renderWeather(ph) {
  const box = $('#todayWeather');
  const w = getWeather();
  const today = todayIso();

  if (ph.phase === 'during') {
    const now = budapestNow();
    const sun = sunTimes(today);
    const sunset = toMinutes(sun.sunset);
    const sunrise = toMinutes(sun.sunrise);
    const light =
      now.min < sunrise
        ? `🌙 Still dark. Sunrise at ${sun.sunrise}.`
        : now.min < sunset
          ? `☀︎ <strong>${hm(sunset - now.min)}</strong> of daylight left · sunset ${sun.sunset}`
          : `🌙 Dark since ${sun.sunset}. Ruin bar o'clock.`;

    let wx = '';
    let wet = false;
    if (w?.hours) {
      const hour = Math.floor(now.min / 60);
      const cur = w.hours[`${today}T${pad2(hour)}:00`];
      let rainAt = null;
      for (let h = hour; h < hour + 12 && h < 24; h++) {
        const x = w.hours[`${today}T${pad2(h)}:00`];
        if (x && (x.rain >= 50 || isWet(x.code))) {
          rainAt = h;
          break;
        }
      }
      if (cur) {
        const d = describe(cur.code);
        wx = `<p class="wx-now"><span aria-hidden="true">${d.emoji}</span> <strong>${Math.round(cur.temp)}°C</strong> ${esc(d.label.toLowerCase())}</p>`;
      }
      wet = rainAt !== null && rainAt - hour <= 3;
      wx += `<p class="fine">${rainAt === null ? 'No rain expected for the rest of the day.' : rainAt === hour ? 'Wet right now.' : `Rain likely from ${pad2(rainAt)}:00.`}</p>`;
    }
    const ideas = wet ? indoorIdeas() : [];
    box.smartHTML = `<article class="card weather-card">
        <p class="daylight">${light}</p>
        ${wx}
        ${
          ideas.length
            ? `<p class="kicker">Stay dry · indoor ideas</p><div class="chips wrap">${ideas
                .map((p) => `<button class="chip" data-open="${esc(p.id)}">${cat(p).emoji} ${esc(p.name)}</button>`)
                .join('')}</div>`
            : ''
        }
      </article>`;
    return;
  }

  if (ph.phase === 'before' && S.state.trip.start) {
    const len = S.tripLength() || 1;
    const days = Array.from({ length: len }, (_, i) => S.dayDate(i) || S.state.trip.start);
    const have = days.filter((d) => w?.days?.[d]);
    const sun = sunTimes(S.state.trip.start);
    box.smartHTML = `<article class="card weather-card">
        <div class="card-head"><h2>Forecast.</h2><span class="fine">Open-Meteo</span></div>
        ${
          have.length
            ? `<div class="forecast">${have
                .map((d) => {
                  const f = w.days[d];
                  const x = describe(f.code);
                  return `<div class="fc-day"><small>${esc(fmtDayShort(d))}</small><span aria-hidden="true">${x.emoji}</span><strong>${Math.round(f.max)}° <em>${Math.round(f.min)}°</em></strong><small>${f.rain ?? 0}% rain</small><span class="sr-only">${esc(x.label)}</span></div>`;
                })
                .join('')}</div>
               ${have.length < days.length ? `<p class="fine">The rest shows up about 16 days before.</p>` : ''}`
            : `<p class="fine">The forecast appears about 16 days before you land${w ? '' : ' (and needs internet once)'}.</p>`
        }
        <p class="daylight">☀︎ Sunset around <strong>${sun.sunset}</strong>. Do the views and walks early, save baths and bars for the dark.</p>
      </article>`;
    return;
  }
  box.smartHTML = '';
}

/* ======================================================================
   EXPLORE
   ====================================================================== */

function filteredPlaces() {
  const q = norm(ui.q.trim());
  let list = S.allPlaces().filter((p) => {
    if (ui.cat !== 'all' && p.cat !== ui.cat) return false;
    const m = S.mark(p.id);
    if (ui.show === 'saved' && !m.saved) return false;
    if (ui.show === 'todo' && m.visited) return false;
    if (ui.show === 'visited' && !m.visited) return false;
    if (q && !norm([p.name, p.desc, p.tip, p.szisi, isSzisi(p) ? 'szisi' : '', cat(p).label, p.query, m.note].join(' ')).includes(q)) return false;
    if (ui.guide && !(p.guide || p.tip)) return false;
    if (ui.szisi && !isSzisi(p)) return false;
    if (ui.openNow && !hoursStatus(p)?.open) return false;
    if (ui.openLate && !openLate(p)) return false;
    return true;
  });
  if (ui.near && ui.me) {
    list = list
      .map((p) => [p, distTo(p) ?? Infinity])
      .sort((a, b) => a[1] - b[1])
      .map(([p]) => p);
  } else {
    // Szisi's picks first (stable sort keeps the rest in order).
    list = list.sort((a, b) => isSzisi(b) - isSzisi(a));
  }
  return list;
}

function placeCard(p) {
  const m = S.mark(p.id);
  const d = distTo(p);
  const meta = [cat(p).label];
  if (d !== null) meta.push(walkText(d));
  if (m.visited) meta.push('✓ Done');
  if (p.community?.length) meta.push('Reddit pick');
  if (p.guide) meta.push('r/budapest guide');
  else if (p.tip) meta.push('r/budapest tip');
  if (p.custom) meta.push('Our find');
  if (!hasCoords(p)) meta.push('No pin');
  const sz = isSzisi(p);
  return `<article class="place${m.visited ? ' is-done' : ''}${sz ? ' is-szisi' : ''}">
    <button class="place-main" data-open="${esc(p.id)}">
      <span class="place-icon" style="--c:${cat(p).color}" aria-hidden="true">${cat(p).emoji}</span>
      <span class="place-body">
        ${sz ? `<span class="szisi-stamp">${SEAL_SMALL}Szisi approved</span>` : ''}
        <span class="place-name">${esc(p.name)}</span>
        <span class="place-meta">${esc(meta.join(' · '))}</span>
        ${hoursBadge(p)}
        ${sz && p.szisi ? `<span class="szisi-quote">“${esc(p.szisi)}” <em>Szisi</em></span>` : ''}
        ${p.desc && !(sz && p.szisi) ? `<span class="place-desc">${esc(p.desc)}</span>` : ''}
      </span>
    </button>
    <button class="heart" data-save="${esc(p.id)}" aria-pressed="${m.saved}" aria-label="${m.saved ? 'Unsave' : 'Save'} ${esc(p.name)}">♥</button>
  </article>`;
}

function renderExplore() {
  const all = S.allPlaces();
  const counts = {};
  all.forEach((p) => (counts[p.cat] = (counts[p.cat] || 0) + 1));
  $('#catChips').smartHTML =
    `<button class="chip" data-cat="all" aria-pressed="${ui.cat === 'all'}">All <small>${all.length}</small></button>` +
    Object.entries(CATEGORIES)
      .filter(([k]) => counts[k])
      .map(([k, c]) => `<button class="chip" data-cat="${k}" aria-pressed="${ui.cat === k}" style="--c:${c.color}">${c.emoji} ${esc(c.label)} <small>${counts[k]}</small></button>`)
      .join('');

  $$('#explore .seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.show === ui.show)));
  $('#sortNear').setAttribute('aria-pressed', String(ui.near));
  $('#openNow').setAttribute('aria-pressed', String(ui.openNow));
  $('#openLate').setAttribute('aria-pressed', String(ui.openLate));
  $('#guideOnly').setAttribute('aria-pressed', String(ui.guide));
  $('#szisiOnly').setAttribute('aria-pressed', String(ui.szisi));

  const list = filteredPlaces();
  const hoursNote = ui.openNow || ui.openLate ? ' · only places with known hours' : '';
  $('#resultCount').textContent = (list.length === all.length ? `${list.length} places` : `${list.length} of ${all.length} places`) + hoursNote;
  $('#placeList').smartHTML = list.length
    ? list.map(placeCard).join('')
    : `<p class="empty">Nothing here${ui.q ? ` for “${esc(ui.q)}”` : ''}. ${ui.show === 'saved' ? 'Tap ♥ on a place to save it.' : 'Try another filter.'}</p>`;

  if (exploreMap) {
    exploreMap.setPlaces(list, openSheet);
    exploreMap.setHome(S.state.trip);
    exploreMap.setMe(ui.me);
  }
}

/* ======================================================================
   Place sheet
   ====================================================================== */

function openSheet(id) {
  ui.sheetId = String(id);
  renderSheet();
  const dlg = $('#sheet');
  if (!dlg.open) dlg.showModal();
}

function renderSheet() {
  const dlg = $('#sheet');
  if (!ui.sheetId) return;
  const p = S.placeById(ui.sheetId);
  if (!p) {
    dlg.close();
    return;
  }
  // Don't rebuild while someone is typing a note.
  if (dlg.contains(document.activeElement) && document.activeElement.matches('textarea')) return;

  const m = S.mark(p.id);
  const c = cat(p);
  const d = distTo(p);
  const inDays = S.state.days.map((day, i) => (day.items.includes(String(p.id)) ? i : -1)).filter((i) => i >= 0);
  const pinNote = !hasCoords(p) ? 'No map pin yet. Directions still work.' : p.approx ? 'Pin is approximate (street or square).' : '';

  $('#sheetBody').smartHTML = `
    <div class="sheet-head">
      <span class="place-icon lg" style="--c:${c.color}" aria-hidden="true">${c.emoji}</span>
      <div class="grow">
        <p class="kicker">${esc(c.label)}${p.custom ? ' · our find' : ''}${p.community?.length ? ' · Reddit pick' : ''}${p.guide ? ' · r/budapest guide' : ''}</p>
        <h2 id="sheetTitle">${esc(p.name)}</h2>
      </div>
      <button class="icon-btn" data-close aria-label="Close">✕</button>
    </div>
    ${p.desc ? `<p class="sheet-desc">${esc(p.desc)}</p>` : ''}
    ${
      isSzisi(p)
        ? `<div class="szisi-box">${SEAL}
            <div class="szisi-body">
              <p class="kicker">Szisi's seal of approval</p>
              <p class="szisi-says">${p.szisi ? `“${esc(p.szisi)}”` : 'Approved, no notes needed.'}</p>
              <p class="fine">Szisi, our local</p>
              ${(p.szisiNear || []).map(S.placeById).filter(Boolean).map((n) => `<button class="chip" data-open="${esc(n.id)}">${cat(n).emoji} ${esc(n.name)}</button>`).join('')}
            </div>
          </div>`
        : ''
    }
    ${p.tip ? `<div class="tip-box"><p class="kicker">📖 Local tip · r/budapest guide</p><p>${esc(p.tip)}</p></div>` : ''}
    ${d !== null ? `<p class="fine">📍 ${esc(walkText(d))} from you (as the crow flies, roughly)</p>` : ''}
    ${pinNote ? `<p class="fine">${pinNote}</p>` : ''}
    ${
      p.hours
        ? `<details class="hours-box"><summary>${hoursBadge(p) || '<span class="hours-badge">Hours</span>'} <span class="fine">see hours</span></summary>
            <ul>${prettyHours(p.hours).map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
            <p class="fine">From OpenStreetMap, may be out of date. Check the venue before a long trek.</p></details>`
        : ''
    }

    <div class="toggle-row">
      <button class="toggle" data-save="${esc(p.id)}" aria-pressed="${m.saved}">♥ ${m.saved ? 'Saved' : 'Save'}</button>
      <button class="toggle done" data-visit="${esc(p.id)}" aria-pressed="${m.visited}">✓ ${m.visited ? 'Done' : 'Mark done'}</button>
    </div>
    <div class="btn-row">
      <a class="btn primary grow" href="${esc(mapsDirUrl(p.query || p.name + ', Budapest'))}" target="_blank" rel="noopener">Directions ↗</a>
      ${hasCoords(p) ? `<button class="btn" data-focus="${esc(p.id)}">Show on map</button>` : ''}
    </div>

    <div class="sheet-section">
      <label class="field-label" for="sheetDay">Add to the plan${inDays.length ? ` · already in ${inDays.map((i) => esc(dayLabel(i))).join(', ')}` : ''}</label>
      <div class="add-row">
        <select id="sheetDay">${S.state.days
          .map((_, i) => `<option value="${i}" ${i === (ui.day ?? defaultDay()) ? 'selected' : ''}>${esc(dayLabel(i, { long: true }))}</option>`)
          .join('')}</select>
        <button class="btn" data-add-to-day="${esc(p.id)}">Add</button>
      </div>
    </div>

    <div class="sheet-section">
      <label class="field-label" for="sheetNote">Our notes</label>
      <textarea id="sheetNote" rows="2" data-note="${esc(p.id)}" placeholder="What to order, who to blame…">${esc(m.note)}</textarea>
    </div>

    ${
      p.community?.length || p.website || p.guide || p.tip
        ? `<div class="sheet-section links">
            ${p.website ? `<a href="${esc(p.website)}" target="_blank" rel="noopener">Venue website ↗</a>` : ''}
            ${p.guide || p.tip ? `<a href="${esc(GUIDE_URL)}" target="_blank" rel="noopener">r/budapest guide ↗</a>` : ''}
            ${(p.community || []).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">Reddit thread ${i + 1} ↗</a>`).join('')}
          </div>
          ${p.checked ? `<p class="fine">Community sources checked ${esc(fmtDayMid(p.checked))}. Hours and prices aren't live.</p>` : ''}`
        : ''
    }
    ${p.custom ? `<button class="btn danger wide" data-delete-place="${esc(p.id)}">Delete this place</button>` : ''}
  `;
}

/* ======================================================================
   PLAN
   ====================================================================== */

function stopRow(p, n, { compact = false, index } = {}) {
  const c = cat(p);
  const m = S.mark(p.id);
  return `<li class="stop${m.visited ? ' is-done' : ''}">
    <span class="stop-num" style="--c:${c.color}">${n + 1}</span>
    <button class="stop-main" data-open="${esc(p.id)}">
      <strong>${esc(p.name)}</strong>
      <small>${c.emoji} ${esc(c.label)}${m.visited ? ' · ✓ done' : ''}</small>
    </button>
    ${
      compact
        ? `<a class="btn small" href="${esc(mapsDirUrl(p.query || p.name))}" target="_blank" rel="noopener" aria-label="Directions to ${esc(p.name)}">Go ↗</a>`
        : `<span class="stop-tools">
            <button class="mini" data-move="${index}" data-dir="-1" aria-label="Move up" ${index === 0 ? 'disabled' : ''}>↑</button>
            <button class="mini" data-move="${index}" data-dir="1" aria-label="Move down">↓</button>
            <button class="mini" data-remove-stop="${index}" aria-label="Remove ${esc(p.name)}">✕</button>
          </span>`
    }
  </li>`;
}

function renderPlan() {
  const days = S.state.days;
  if (ui.day === null) ui.day = defaultDay();
  ui.day = Math.min(Math.max(0, ui.day), days.length - 1);
  const i = ui.day;
  const day = days[i];
  const len = S.tripLength();
  const todayIdx = S.dayIndexFor(todayIso());

  $('#dayChips').smartHTML = days
    .map(
      (d, n) =>
        `<button class="chip${n === todayIdx ? ' is-today' : ''}" data-day="${n}" aria-pressed="${n === i}">${esc(dayLabel(n))}${d.items.length ? ` <small>${d.items.length}</small>` : ''}</button>`,
    )
    .join('');

  const date = S.dayDate(i);
  $('#dayKicker').textContent = date ? `Day ${i + 1} of ${len}${i === todayIdx ? ' · today' : ''}` : len ? 'Extra day' : 'No dates yet';
  $('#dayTitle').textContent = date ? fmtDayLong(date) : `Day ${i + 1}`;

  const stops = day.items.map(S.placeById).filter(Boolean);
  $('#dayItems').smartHTML = stops.length
    ? stops.map((p, n) => stopRow(p, n, { index: n })).join('')
    : `<li class="empty">No stops yet. Add some below, or use “Add to the plan” on any place.</li>`;
  // The last ↓ shouldn't be clickable.
  const downs = $$('#dayItems [data-dir="1"]');
  if (downs.length) downs[downs.length - 1].disabled = true;

  const route = $('#dayRoute');
  if (stops.length >= 2) {
    route.href = mapsRouteUrl(stops);
    route.hidden = false;
  } else if (stops.length === 1) {
    route.href = mapsDirUrl(stops[0].query || stops[0].name);
    route.hidden = false;
  } else route.hidden = true;

  // Picker: every place not already in this day, grouped by category.
  const groups = {};
  for (const p of S.allPlaces()) {
    if (day.items.includes(String(p.id))) continue;
    (groups[p.cat] ||= []).push(p);
  }
  $('#dayAdd').smartHTML =
    `<option value="">Choose a place…</option>` +
    Object.entries(CATEGORIES)
      .filter(([k]) => groups[k])
      .map(
        ([k, c]) =>
          `<optgroup label="${c.emoji} ${esc(c.label)}">${groups[k]
            .sort((a, b) => (S.mark(b.id).saved - S.mark(a.id).saved) || a.name.localeCompare(b.name))
            .map((p) => `<option value="${esc(p.id)}">${S.mark(p.id).saved ? '♥ ' : ''}${esc(p.name)}</option>`)
            .join('')}</optgroup>`,
      )
      .join('');

  const note = $('#dayNote');
  if (document.activeElement !== note) note.value = day.note;

  const isExtra = i >= Math.max(len, 3) && i === days.length - 1;
  $('#plan').querySelector('.remove-day')?.remove();
  if (isExtra) {
    $('#addDay').insertAdjacentHTML('afterend', `<button class="btn ghost wide remove-day" data-action="remove-day">Remove this day</button>`);
  }

  if (planMap) {
    planMap.setPlaces(stops, openSheet, { numbered: true });
    planMap.setHome(S.state.trip);
    planMap.setMe(ui.me);
    planMap.fit({ includeHome: stops.length === 0 });
  }
}

/* ======================================================================
   KIT: surprise, converter, expenses
   ====================================================================== */

function renderKit() {
  $('#moodChips').smartHTML = MOODS.map(
    (m) => `<button class="chip" data-mood="${m.key}" aria-pressed="${ui.mood === m.key}">${m.emoji} ${m.label}</button>`,
  ).join('');
  renderTally();
  renderConverter();
  renderExpenses();
}

const localDate = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

function renderTally() {
  const today = todayIso();
  const drinks = S.state.drinks;
  const col = (p) => {
    const mine = drinks.filter((d) => d.p === p);
    const tonight = mine.filter((d) => localDate(d.at) === today).length;
    return `<div class="tally-col">
      <div class="tally-head">
        <div><strong>${esc(S.state.people[p])}</strong><small>${mine.length} total · ${tonight} today</small></div>
        <button class="mini" data-undo-drink="${p}" aria-label="Undo ${esc(S.state.people[p])}'s last drink" ${mine.length ? '' : 'disabled'}>↶</button>
      </div>
      <div class="tally-btns">${S.DRINKS.map((k) => {
        const n = mine.filter((d) => d.k === k.key).length;
        return `<button class="tally-btn${k.key === 'water' ? ' water' : ''}" data-drink="${k.key}" data-p="${p}" aria-label="${esc(k.label)} for ${esc(S.state.people[p])}, ${n} so far">
          <span aria-hidden="true">${k.emoji}</span><b>${n}</b><small>${esc(k.label)}</small></button>`;
      }).join('')}</div>
    </div>`;
  };
  const together = S.DRINKS.map((k) => [k, drinks.filter((d) => d.k === k.key).length]).filter(([, n]) => n);
  $('#tallyBody').smartHTML = `<div class="tally-grid">${col(0)}${col(1)}</div>
    <p class="fine">${together.length ? 'Together: ' + together.map(([k, n]) => `${k.emoji} ${n}`).join(' · ') : 'Nothing logged yet. Suspiciously sober.'}</p>`;
}

function renderPhrases() {
  $('#phraseBody').innerHTML =
    PHRASE_GROUPS.map(
      (g) => `<h3 class="phrase-group">${esc(g.title)}</h3><ul class="phrase-list">${g.phrases
        .map(
          (ph) => `<li>
            <div><strong lang="hu">${esc(ph.hu)}</strong><small class="say">${esc(ph.say)}</small><span>${esc(ph.en)}</span></div>
            <button class="mini" data-speak="${esc(ph.hu)}" aria-label="Hear “${esc(ph.hu)}”">🔊</button>
          </li>`,
        )
        .join('')}</ul>`,
    ).join('') +
    `<h3 class="phrase-group">Letters that trip you up</h3>
     <div class="chips wrap">${PRONUNCIATION.map(([a, b]) => `<span class="chip static"><b lang="hu">${esc(a)}</b>&nbsp;→ ${esc(b)}</span>`).join('')}</div>
     <p class="lore">${esc(LORE)}</p>`;
}

function renderGoodToKnow() {
  $('#gtkBody').innerHTML =
    GOOD_TO_KNOW.map(
      (s, i) => `<details class="gtk"${i === 0 ? ' open' : ''}>
        <summary><span aria-hidden="true">${s.icon}</span> ${esc(s.title)}</summary>
        <ul>${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </details>`,
    ).join('') +
    `<details class="gtk avoid">
      <summary><span aria-hidden="true">🚫</span> Avoid</summary>
      <ul>${AVOID.map(([what, why]) => `<li><strong>${esc(what)}</strong><span>${esc(why)}</span></li>`).join('')}</ul>
    </details>`;
}

function speak(text) {
  if (!('speechSynthesis' in window)) return toast('This phone can’t speak. Use the sound-alike.');
  const voice = speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('hu'));
  if (!voice && speechSynthesis.getVoices().length) toast('No Hungarian voice installed. Trying anyway…');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.split(' / ')[0]);
  u.lang = 'hu-HU';
  if (voice) u.voice = voice;
  u.rate = 0.85;
  speechSynthesis.speak(u);
}

function roll() {
  const mood = MOODS.find((m) => m.key === ui.mood);
  let pool = S.allPlaces().filter((p) => !mood.cats || mood.cats.includes(p.cat));
  if ($('#skipVisited').checked) pool = pool.filter((p) => !S.mark(p.id).visited);
  if ($('#skipClosed').checked) pool = pool.filter((p) => !knownClosed(p));
  if ($('#onlySzisi').checked) pool = pool.filter(isSzisi);
  if ($('#preferNear').checked) {
    if (!ui.me) {
      locate();
      toast('Getting your location… roll again in a second.');
      return;
    }
    pool = pool.filter((p) => (distTo(p) ?? Infinity) < 1500);
  }
  if (!pool.length) {
    $('#surpriseResult').innerHTML = `<span class="big-emoji" aria-hidden="true">🤷</span><p>Nothing left for that mood. Untick something, or go home.</p>`;
    return;
  }
  if (pool.length > 1) pool = pool.filter((p) => String(p.id) !== ui.lastPick);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  ui.lastPick = String(pick.id);

  const out = $('#surpriseResult');
  const land = () => {
    const d = distTo(pick);
    out.innerHTML = `<span class="big-emoji" aria-hidden="true">${cat(pick).emoji}</span>
      <p class="kicker">${esc(cat(pick).label)}${d !== null ? ` · ${esc(walkText(d))}` : ''}</p>
      <h3>${esc(pick.name)}</h3>
      ${hoursBadge(pick)}
      ${pick.desc ? `<p class="fine">${esc(pick.desc)}</p>` : ''}
      <div class="btn-row center">
        <a class="btn primary" href="${esc(mapsDirUrl(pick.query || pick.name))}" target="_blank" rel="noopener">Let's go ↗</a>
        <button class="btn" data-open="${esc(pick.id)}">Tell me more</button>
      </div>`;
    out.classList.remove('rolling');
    out.classList.remove('landed');
    void out.offsetWidth;
    out.classList.add('landed');
    burst(centerOf(out.querySelector('.big-emoji') || out), ['✨', '⭐'], { count: 8, spread: 60 });
    haptic(15);
  };
  if (reducedMotion) return land();
  out.classList.add('rolling');
  let n = 0;
  const spin = setInterval(() => {
    const p = pool[Math.floor(Math.random() * pool.length)];
    out.innerHTML = `<span class="big-emoji" aria-hidden="true">${cat(p).emoji}</span><h3>${esc(p.name)}</h3>`;
    if (++n > 9) {
      clearInterval(spin);
      land();
    }
  }, 70);
}

function renderConverter() {
  const rate = S.state.rate;
  const rateInput = $('#rate');
  if (document.activeElement !== rateInput) rateInput.value = rate;
  const amount = Math.max(0, Number($('#convAmount').value) || 0);
  const result = ui.fromHuf ? amount / rate : amount * rate;
  $('#convFromLabel').textContent = ui.fromHuf ? 'Forint' : 'Euro';
  $('#convToLabel').textContent = ui.fromHuf ? 'Euro' : 'Forint';
  $('#convOut').textContent = ui.fromHuf ? eur(result) : huf(result);
  $('#convSplit').textContent = amount ? `Split two ways: ${ui.fromHuf ? `${huf(amount / 2)} / ${eur(result / 2)}` : `${eur(amount / 2)} / ${huf(result / 2)}`} each.` : '';
  const quick = ui.fromHuf ? [1000, 2500, 5000, 10000, 20000] : [5, 10, 20, 50, 100];
  $('#convQuick').smartHTML = quick
    .map((q) => `<button class="chip" data-quick="${q}">${ui.fromHuf ? huf(q) : eur(q).replace('.00', '')}</button>`)
    .join('');
}

function renderExpenses() {
  const [a, b] = S.state.people;
  const payer = $('#expPayer');
  const keep = payer.value;
  payer.innerHTML = `<option value="0">${esc(a)}</option><option value="1">${esc(b)}</option>`;
  payer.value = keep || '0';

  const { total, paid, diff } = S.balance();
  const rate = S.state.rate;
  let verdict = 'All square. Suspicious.';
  if (Math.abs(diff) >= 1) {
    const [debtor, creditor] = diff > 0 ? [b, a] : [a, b];
    verdict = `<strong>${esc(debtor)}</strong> owes <strong>${esc(creditor)}</strong> ${huf(Math.abs(diff))} <small>(≈ ${eur(Math.abs(diff) / rate)})</small>`;
  }
  $('#balance').smartHTML = S.state.expenses.length
    ? `<p class="verdict">${verdict}</p>
       <div class="paid"><span>${esc(a)} paid ${huf(paid[0])}</span><span>${esc(b)} paid ${huf(paid[1])}</span></div>
       <p class="fine">Total ${huf(total)} (≈ ${eur(total / rate)}) · ${huf(total / 2)} each. Euro amounts use your rate above.</p>`
    : `<p class="fine">No damage yet. Add what you spend and it splits 50/50.</p>`;

  $('#expenseList').smartHTML = [...S.state.expenses]
    .reverse()
    .map(
      (e) => `<li>
        <div><strong>${esc(e.what)}</strong><small>${esc(S.state.people[e.payer])} paid${e.at ? ` · ${esc(fmtDayShort(e.at.slice(0, 10)))}` : ''}</small></div>
        <span class="amt">${e.cur === 'EUR' ? eur(e.amount) : huf(e.amount)}</span>
        <button class="mini" data-del-exp="${esc(e.id)}" aria-label="Delete ${esc(e.what)}">✕</button>
      </li>`,
    )
    .join('');
}

/* ======================================================================
   TRIP: stats, achievements, journal
   ====================================================================== */

function renderTrip() {
  const all = S.allPlaces();
  const done = all.filter((p) => S.mark(p.id).visited).length;
  const saved = all.filter((p) => S.mark(p.id).saved).length;
  const unlocked = S.ACHIEVEMENTS.filter((a) => S.achievementStatus(a)).length;
  $('#stats').smartHTML = `
    <div class="stat"><strong>${done}</strong><small>places done</small></div>
    <div class="stat"><strong>${saved}</strong><small>saved</small></div>
    <div class="stat"><strong>${S.state.expenses.length ? huf(S.balance().total).replace(' Ft', '') : '0'}</strong><small>forint spent</small></div>`;

  $('#achCount').textContent = `${unlocked} of ${S.ACHIEVEMENTS.length}`;
  $('#achBar').style.width = `${(unlocked / S.ACHIEVEMENTS.length) * 100}%`;
  $('#achGrid').smartHTML = S.ACHIEVEMENTS.map((a) => {
    const st = S.achievementStatus(a);
    return `<button class="ach${st ? ' on' : ''}" data-ach="${a.key}" aria-pressed="${!!st}">
      <span class="ach-emoji" aria-hidden="true">${a.emoji}</span>
      <strong>${esc(a.title)}</strong>
      <small>${st === 'auto' ? 'Unlocked' : st === 'manual' ? 'Ticked by hand' : esc(a.how)}</small>
    </button>`;
  }).join('');

  const j = $('#journal');
  if (!j.contains(document.activeElement)) {
    j.innerHTML = S.state.days
      .map(
        (d, i) => `<label class="field-label" for="journal${i}">${esc(dayLabel(i, { long: true }))}</label>
          <textarea id="journal${i}" rows="3" data-journal="${i}" placeholder="Things we shouldn't forget…">${esc(d.journal)}</textarea>`,
      )
      .join('');
  }
}

/* ======================================================================
   Settings, import/export, add place, map picking
   ====================================================================== */

let pendingHome = null; // coords picked on the map before "Save trip details"
let pendingNew = null; // coords for a new place

function fillSettings() {
  const t = S.state.trip;
  $('#stayName').value = t.name;
  $('#stayAddress').value = t.address;
  $('#tripStart').value = t.start;
  $('#tripEnd').value = t.end;
  pendingHome = hasCoords(t) ? { lat: t.lat, lon: t.lon } : null;
  showHomeCoords();
  $('#person0').value = S.state.people[0];
  $('#person1').value = S.state.people[1];
  $('#storageWarn').hidden = S.storageWorks();
}
const showHomeCoords = () =>
  ($('#homeCoords').textContent = pendingHome ? 'Pinned ✓ (shows on the maps)' : 'Optional. Lets the map show home and distances.');

function startPick(dialog, onPicked) {
  if (!exploreMap) setTab('explore');
  else setTab('explore', { scroll: false });
  if (!exploreMap) return toast('The map needs an internet connection.');
  dialog.close();
  $('#pickBar').hidden = false;
  $('#exploreMap').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  exploreMap.pick((coords) => {
    $('#pickBar').hidden = true;
    onPicked(coords);
    dialog.showModal();
  });
  $('#pickCancel').onclick = () => {
    exploreMap.cancelPick();
    $('#pickBar').hidden = true;
    dialog.showModal();
  };
}

async function importFile(file) {
  let obj;
  try {
    obj = JSON.parse(await readFile(file));
  } catch (e) {
    return toast(e.message.includes('big') ? e.message : "That isn't a valid JSON file.");
  }
  if (obj?.type === 'budapest-trip-details' && obj.trip) {
    S.update((s) => {
      s.trip = S.cleanTrip({ ...s.trip, ...obj.trip });
      S.ensureDays(s);
    });
    fillSettings();
    toast('Trip details imported.');
  } else if (obj?.type === 'budapest-trip-backup' && obj.data) {
    if (!confirm('Replace everything on this phone with this backup?')) return;
    S.replaceAll(obj.data);
    fillSettings();
    toast('Backup restored.');
  } else {
    toast("This app doesn't recognise that file.");
  }
}

function openAddPlace(prefill = {}) {
  $('#addForm').reset();
  pendingNew = prefill.coords || null;
  $('#newCoords').textContent = pendingNew ? 'Pinned ✓' : 'No pin yet. It will still show in lists.';
  $('#addDialog').showModal();
}

/* ======================================================================
   Location
   ====================================================================== */

let watching = false;
function locate() {
  if (!('geolocation' in navigator)) return toast('This browser has no location.');
  if (watching) {
    if (ui.me && exploreMap) exploreMap.leaflet.setView([ui.me.lat, ui.me.lon], 15);
    return;
  }
  watching = true;
  navigator.geolocation.watchPosition(
    (pos) => {
      const first = !ui.me;
      ui.me = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      render();
      if (first && exploreMap && ui.tab === 'explore') exploreMap.leaflet.setView([ui.me.lat, ui.me.lon], 15);
    },
    () => {
      watching = false;
      toast('Location is blocked or unavailable.');
    },
    { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 },
  );
}

/* ======================================================================
   Render + events
   ====================================================================== */

function render() {
  renderToday();
  renderExplore();
  renderPlan();
  renderKit();
  renderTrip();
  if ($('#sheet').open) renderSheet();
}

const clicks = {
  tab: (el) => setTab(el.dataset.tab),
  go: (el) => {
    if ('near' in el.dataset) {
      ui.near = true;
      locate();
    }
    setTab(el.dataset.go);
    if (el.dataset.scroll) $('#' + el.dataset.scroll).scrollIntoView({ block: 'start' });
  },
  day: (el) => {
    ui.day = +el.dataset.day;
    if (ui.tab !== 'plan') setTab('plan');
    else render();
  },
  open: (el) => openSheet(el.dataset.open),
  save: (el) => {
    const id = el.dataset.save;
    const at = centerOf(el);
    const m = S.mark(id);
    S.setMark(id, { saved: !m.saved });
    if (!m.saved) {
      burst(at, ['♥'], { count: 9, color: 'var(--red)' });
      haptic();
    }
    pop(`[data-save="${CSS.escape(id)}"]`);
    toast(m.saved ? 'Removed from saved' : 'Saved ♥');
  },
  visit: (el) => {
    const id = el.dataset.visit;
    const at = centerOf(el);
    const m = S.mark(id);
    withAchievements(() => S.setMark(id, { visited: !m.visited }), m.visited ? 'Marked as not done' : 'Done ✓');
    if (!m.visited) {
      burst(at, ['✨', '✓', '⭐'], { count: 10, spread: 56 });
      haptic();
    }
    pop(`[data-visit="${CSS.escape(id)}"]`);
  },
  focus: (el) => {
    $('#sheet').close();
    setTab('explore', { scroll: false });
    $('#exploreMap').scrollIntoView({ block: 'center' });
    exploreMap?.focus(S.placeById(el.dataset.focus));
  },
  cat: (el) => {
    ui.cat = el.dataset.cat;
    renderExplore();
    exploreMap?.fit();
  },
  show: (el) => {
    ui.show = el.dataset.show;
    renderExplore();
  },
  addToDay: (el) => {
    const i = +$('#sheetDay').value;
    const id = el.dataset.addToDay;
    if (S.state.days[i].items.includes(id)) return toast(`Already in ${dayLabel(i)}`);
    const at = centerOf(el);
    S.update((s) => s.days[i].items.push(id));
    ui.day = i;
    floatUp(at, `📌 ${dayLabel(i)}`);
    toast(`Added to ${dayLabel(i)}`);
  },
  move: (el) => {
    const from = +el.dataset.move;
    const to = from + +el.dataset.dir;
    S.update((s) => {
      const items = s.days[ui.day].items;
      if (to < 0 || to >= items.length) return;
      [items[from], items[to]] = [items[to], items[from]];
    });
  },
  removeStop: (el) => S.update((s) => s.days[ui.day].items.splice(+el.dataset.removeStop, 1)),
  mood: (el) => {
    ui.mood = el.dataset.mood;
    renderKit();
  },
  quick: (el) => {
    $('#convAmount').value = el.dataset.quick;
    renderConverter();
  },
  delExp: (el) => {
    const e = S.state.expenses.find((x) => x.id === el.dataset.delExp);
    if (e && confirm(`Delete “${e.what}”?`))
      S.update((s) => {
        s.expenses = s.expenses.filter((x) => x.id !== e.id);
        s.gone.push(e.id);
      });
  },
  drink: (el) => {
    const p = el.dataset.p === '1' ? 1 : 0;
    const k = S.DRINKS.find((d) => d.key === el.dataset.drink);
    if (!k) return;
    const at = centerOf(el);
    withAchievements(
      () => S.update((s) => s.drinks.push({ id: uid(), p, k: k.key, at: new Date().toISOString() })),
      `${k.emoji} +1 for ${S.state.people[p]}`,
    );
    floatUp(at, `+1 ${k.emoji}`);
    pop(`[data-drink="${k.key}"][data-p="${p}"]`);
    haptic();
  },
  undoDrink: (el) => {
    const p = el.dataset.undoDrink === '1' ? 1 : 0;
    const last = [...S.state.drinks].reverse().find((d) => d.p === p);
    if (!last) return;
    S.update((s) => {
      s.drinks = s.drinks.filter((d) => d.id !== last.id);
      s.gone.push(last.id);
    });
    toast('Undone. We never saw that.');
  },
  speak: (el) => speak(el.dataset.speak),
  ach: (el) => {
    const a = S.ACHIEVEMENTS.find((x) => x.key === el.dataset.ach);
    if (S.achievementStatus(a) === 'auto') return toast('Earned by marking places as done.');
    S.update((s) => {
      if (s.ach[a.key]) delete s.ach[a.key];
      else s.ach[a.key] = true;
    });
    if (S.state.ach[a.key]) celebrate({ emoji: a.emoji, title: a.title, sub: 'Ticked by hand. We believe you.' });
  },
  deletePlace: (el) => {
    const id = el.dataset.deletePlace;
    if (!confirm('Delete this place from this phone?')) return;
    $('#sheet').close();
    S.update((s) => {
      s.custom = s.custom.filter((p) => p.id !== id);
      delete s.marks[id];
      s.days.forEach((d) => (d.items = d.items.filter((x) => x !== id)));
    });
  },
  close: (el) => el.closest('dialog').close(),
  action: (el) => {
    const a = el.dataset.action;
    if (a === 'settings') $('#openSettings').click();
    if (a === 'import') $('#importFile').click();
    if (a === 'add-place') openAddPlace();
    if (a === 'share') openShare();
    if (a === 'next-tip') {
      ui.tipShift++;
      renderToday();
      pop('.tip-card');
    }
    if (a === 'copy-address')
      navigator.clipboard?.writeText(homeQuery()).then(
        () => toast('Address copied. Paste it to the taxi app.'),
        () => toast(homeQuery()),
      );
    if (a === 'remove-day') {
      if (S.state.days[ui.day].items.length && !confirm('This day has stops. Remove it anyway?')) return;
      S.update((s) => s.days.splice(ui.day, 1));
      ui.day = Math.max(0, ui.day - 1);
      render();
    }
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest(
    '[data-tab],[data-go],[data-day],[data-open],[data-save],[data-visit],[data-focus],[data-cat],[data-show],[data-add-to-day],[data-move],[data-remove-stop],[data-mood],[data-quick],[data-del-exp],[data-drink],[data-undo-drink],[data-speak],[data-ach],[data-delete-place],[data-close],[data-action]',
  );
  if (!el || el.disabled) return;
  for (const key of Object.keys(clicks)) {
    if (key in el.dataset) {
      e.preventDefault();
      clicks[key](el);
      return;
    }
  }
});

// Close dialogs by tapping the backdrop.
$$('dialog').forEach((d) =>
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  }),
);
$('#sheet').addEventListener('close', () => (ui.sheetId = null));

// Typing: save quietly so the field keeps focus.
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'search') {
    ui.q = t.value;
    renderExplore();
  } else if (t.id === 'dayNote') S.update((s) => (s.days[ui.day].note = t.value.slice(0, 3000)), { silent: true });
  else if (t.dataset.journal) S.update((s) => (s.days[+t.dataset.journal].journal = t.value.slice(0, 10000)), { silent: true });
  else if (t.dataset.note) {
    const id = t.dataset.note;
    S.update(
      (s) => {
        const m = { ...S.mark(id), note: t.value.slice(0, 1000) };
        if (m.saved || m.visited || m.note) s.marks[id] = m;
        else delete s.marks[id];
      },
      { silent: true },
    );
  } else if (t.id === 'convAmount') renderConverter();
  else if (t.id === 'rate') {
    const r = Number(t.value);
    if (r >= 1 && r <= 10000) {
      S.update((s) => (s.rate = r), { silent: true });
      renderConverter();
      renderExpenses();
    }
  }
});

$('#search').addEventListener('search', () => {
  ui.q = $('#search').value;
  renderExplore();
});

$('#sortNear').addEventListener('click', () => {
  ui.near = !ui.near;
  if (ui.near) locate();
  renderExplore();
});
$('#openNow').addEventListener('click', () => {
  ui.openNow = !ui.openNow;
  if (ui.openNow) ui.openLate = false;
  renderExplore();
});
$('#guideOnly').addEventListener('click', () => {
  ui.guide = !ui.guide;
  renderExplore();
});
$('#szisiOnly').addEventListener('click', () => {
  ui.szisi = !ui.szisi;
  renderExplore();
  if (ui.szisi) exploreMap?.fit({ includeHome: false });
});
$('#openLate').addEventListener('click', () => {
  ui.openLate = !ui.openLate;
  if (ui.openLate) ui.openNow = false;
  renderExplore();
});

/* ---------- sync with friend ---------- */

function openShare() {
  $('#settingsDialog').close();
  const needNames = S.namesAreDefault();
  $('#shareNames').hidden = !needNames;
  $('#shareP0').value = needNames ? '' : S.state.people[0];
  $('#shareP1').value = needNames ? '' : S.state.people[1];
  $('#shareSections').innerHTML =
    '<legend class="field-label">Include</legend>' +
    S.SHARE_SECTIONS.map((s) => `<label class="check"><input type="checkbox" name="shareSec" value="${s.key}" checked> ${esc(s.label)}</label>`).join('') +
    `<p class="fine paste-row">Got a link from your friend and this is the home-screen app? Paste it here:</p>
     <div class="add-row"><input id="pasteLink" placeholder="Paste their link" autocomplete="off"><button type="button" class="btn" id="pasteOpen">Open</button></div>`;
  $('#pasteOpen').onclick = () => {
    const v = $('#pasteLink').value.trim();
    const i = v.indexOf('#share=');
    if (i < 0) return toast("That doesn't look like a trip link.");
    $('#shareDialog').close();
    handleIncoming(v.slice(i + '#share='.length));
  };
  $('#shareDialog').showModal();
}

$('#openShare').addEventListener('click', openShare);
$('#shareSend').addEventListener('click', async () => {
  if (!$('#shareNames').hidden) {
    const a = $('#shareP0').value.trim();
    const b = $('#shareP1').value.trim();
    if (!a || !b) return toast('Add both names first.');
    S.update((s) => (s.people = [a.slice(0, 30), b.slice(0, 30)]));
  }
  const sections = $$('input[name="shareSec"]:checked').map((i) => i.value);
  if (!sections.length) return toast('Pick at least one thing to send.');
  let url;
  try {
    url = shareLink(await encodeShare(S.sharePayload(sections)));
  } catch {
    return toast('Could not build the link on this browser.');
  }
  const text = `Budapest trip sync from ${S.state.people.join(' & ')}. Open it to merge.`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Budapest trip sync', text, url });
      $('#shareDialog').close();
      return;
    }
  } catch (e) {
    if (e?.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('Link copied. Paste it to your friend.');
    $('#shareDialog').close();
  } catch {
    prompt('Copy this link and send it to your friend:', url);
  }
});

let incoming = null;
async function handleIncoming(code) {
  history.replaceState(null, '', '#today');
  try {
    incoming = await decodeShare(code);
  } catch (e) {
    incoming = null;
    return toast(e.message === 'Not a trip link' ? "That link isn't a trip sync." : 'That link looks broken. Ask for a fresh one.');
  }
  const map = S.peopleMapping(incoming.people);
  const what = S.describePayload(incoming);
  const sent = incoming.sent ? new Date(incoming.sent) : null;
  $('#receiveBody').innerHTML = `
    <p>From <strong>${esc((incoming.people || []).join(' & '))}</strong>${sent && !isNaN(sent) ? `, sent ${esc(sent.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}` : ''}.</p>
    <p class="fine">Contains ${esc(what.join(', ') || 'nothing new')}. Saved/done marks and expenses are added to yours, nothing of yours gets deleted (except things they deleted).</p>
    ${map.adopt ? `<p class="fine">You'll take their names: ${esc(incoming.people.join(' & '))}.</p>` : ''}
    ${map.flip ? `<p class="fine">Their names are in the opposite order. Expenses and drinks are matched to the right person.</p>` : ''}
    ${map.mismatch ? `<p class="fine warn">Names don't match (theirs: ${esc(incoming.people.join(' & '))}, yours: ${esc(S.state.people.join(' & '))}). Expenses will be matched by order. Fix the names in Settings on one phone if that's wrong.</p>` : ''}`;
  $('#planMode').hidden = !Array.isArray(incoming.days);
  $$('#planMode input')[0].checked = true;
  setTab('today');
  $('#receiveDialog').showModal();
}
$('#receiveMerge').addEventListener('click', () => {
  if (!incoming) return;
  const planMode = $('#planMode input:checked')?.value || 'merge';
  S.mergeShared(incoming, { planMode });
  incoming = null;
  ui.day = null;
  $('#receiveDialog').close();
  toast('Merged ✓ Now send yours back so you both match.');
  confetti(90);
});
$('#locate').addEventListener('click', locate);
$('#fitAll').addEventListener('click', () => exploreMap?.fit());

$('#dayAddBtn').addEventListener('click', () => {
  const id = $('#dayAdd').value;
  if (!id) return toast('Pick a place first.');
  S.update((s) => s.days[ui.day].items.push(id));
});
$('#addDay').addEventListener('click', () => {
  if (!S.addDay()) return toast('That is a lot of days. Maybe go home?');
  ui.day = S.state.days.length - 1;
  render();
});

$('#roll').addEventListener('click', roll);
$('#convSwap').addEventListener('click', () => {
  const amount = Number($('#convAmount').value) || 0;
  const rate = S.state.rate;
  ui.fromHuf = !ui.fromHuf;
  $('#convAmount').value = ui.fromHuf ? Math.round(amount * rate) : +(amount / rate).toFixed(2);
  renderConverter();
});

$('#expenseForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const amount = Number($('#expAmount').value);
  if (!(amount > 0)) return toast('How much was it?');
  S.update((s) =>
    s.expenses.push({
      id: uid(),
      what: $('#expWhat').value.trim().slice(0, 100) || 'Something',
      amount,
      cur: $('#expCur').value === 'EUR' ? 'EUR' : 'HUF',
      payer: $('#expPayer').value === '1' ? 1 : 0,
      at: new Date().toISOString(),
    }),
  );
  $('#expWhat').value = '';
  $('#expAmount').value = '';
  burst(centerOf($('#expenseForm button.primary')), ['🪙', '💸'], { count: 8, spread: 60 });
  toast('Added to the damage.');
});

// Settings
$('#openSettings').addEventListener('click', () => {
  fillSettings();
  $('#settingsDialog').showModal();
});
$('#tripForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const start = $('#tripStart').value;
  const end = $('#tripEnd').value;
  if (start && end && end < start) return toast('You leave before you arrive? Check the dates.');
  if (start && end && daysBetween(start, end) > 29) return toast('Max 30 days. Lucky you, though.');
  S.update((s) => {
    s.trip = S.cleanTrip({
      name: $('#stayName').value,
      address: $('#stayAddress').value,
      start,
      end,
      lat: pendingHome?.lat ?? null,
      lon: pendingHome?.lon ?? null,
    });
    S.ensureDays(s);
  });
  ui.day = null;
  toast('Trip details saved on this phone.');
  $('#settingsDialog').close();
});
$('#homePick').addEventListener('click', () =>
  startPick($('#settingsDialog'), (c) => {
    pendingHome = c;
    showHomeCoords();
    toast('Home pinned. Now hit “Save trip details”.');
  }),
);
$('#peopleForm').addEventListener('submit', (e) => {
  e.preventDefault();
  S.update((s) => (s.people = [$('#person0').value.trim() || 'Me', $('#person1').value.trim() || 'Friend']));
  toast('Names saved.');
});
$('#exportBtn').addEventListener('click', () => {
  download(`budapest-trip-backup-${todayIso()}.json`, S.exportJson());
  toast('Backup downloaded. Keep it private.');
});
$('#importBtn').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) await importFile(f);
});
$('#eraseBtn').addEventListener('click', () => {
  if (!confirm('Erase all trip data on this phone? Export a backup first if you want to keep it.')) return;
  S.eraseAll();
  fillSettings();
  ui.day = null;
  toast('Everything erased on this phone.');
});

// Add place
$('#newCat').innerHTML = Object.entries(CATEGORIES)
  .map(([k, c]) => `<option value="${k}">${c.emoji} ${esc(c.label)}</option>`)
  .join('');
$('#newPick').addEventListener('click', () =>
  startPick($('#addDialog'), (c) => {
    pendingNew = c;
    $('#newCoords').textContent = 'Pinned ✓';
  }),
);
$('#addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#newName').value.trim();
  if (!name) return;
  const place = {
    id: 'c-' + uid(),
    name: name.slice(0, 120),
    cat: $('#newCat').value,
    lat: pendingNew?.lat ?? null,
    lon: pendingNew?.lon ?? null,
    desc: $('#newDesc').value.trim().slice(0, 500),
    query: $('#newQuery').value.trim().slice(0, 200) || `${name}, Budapest, Hungary`,
    custom: true,
  };
  S.update((s) => s.custom.push(place));
  $('#addDialog').close();
  toast('Saved on this phone.');
  openSheet(place.id);
});

// Install prompt (Android/desktop Chrome). iPhone gets instructions instead.
let installEvent = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvent = e;
  $('#installBtn').hidden = false;
});
$('#installBtn').addEventListener('click', async () => {
  if (!installEvent) return;
  installEvent.prompt();
  await installEvent.userChoice;
  installEvent = null;
  $('#installBtn').hidden = true;
});
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent)) {
  $('#installHint').textContent = 'On iPhone: open in Safari, tap Share, then “Add to Home Screen”.';
}

addEventListener('hashchange', () => {
  const code = shareCodeFromHash();
  if (code) handleIncoming(code);
  else setTab(location.hash.slice(1));
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('#pickBar').hidden) $('#pickCancel').click();
});

/* ======================================================================
   Boot
   ====================================================================== */

// Splash: keep it ~2s so the tram gets its moment, then fade. Tap skips. Never longer than 3.5s.
(function splash() {
  const el = $('#splash');
  if (!el) return;
  if (document.documentElement.classList.contains('no-splash')) return el.remove();
  const out = () => {
    if (el.classList.contains('out')) return;
    el.classList.add('out');
    ui.heroFresh = true;
    setTimeout(() => {
      el.remove();
      if (ui.tab === 'today') renderToday();
    }, 550);
  };
  el.addEventListener('click', out);
  const wait = Math.max(0, 2000 - performance.now()); // the tram needs ~1.8s to cross
  Promise.all([document.fonts?.ready?.catch(() => {}), new Promise((r) => setTimeout(r, wait))]).then(out);
  setTimeout(out, 3500);
})();

if (typeof $('#celebrate').showPopover !== 'function') $('#celebrate').hidden = true;

S.subscribe(render);
renderPhrases();
renderGoodToKnow();
const bootShare = shareCodeFromHash();
setTab(bootShare ? 'today' : location.hash.slice(1) || 'today');
if (bootShare) handleIncoming(bootShare);

// Weather: refresh on start and when the app comes back to the foreground (fetches only if 3h stale).
refreshWeather(render);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && refreshWeather(render));
// Opening-hours badges and daylight change with the clock.
setInterval(() => {
  if (document.visibilityState !== 'visible') return;
  refreshWeather(render);
  if (!document.querySelector('dialog[open]') && !document.activeElement?.matches('input, textarea, select')) render();
}, 60_000);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
