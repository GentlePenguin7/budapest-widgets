// All personal data lives here, in this browser's localStorage only.
// Nothing in this file is ever sent anywhere.

import { PLACES, CATEGORIES } from './places.js';
import { isIsoDate, addDays, daysBetween, uid } from './util.js';

const KEY = 'bbd-v3';
const MAX_DAYS = 30;

const blankDay = () => ({ items: [], note: '', journal: '' });

export const blank = () => ({
  v: 3,
  trip: { name: '', address: '', start: '', end: '', lat: null, lon: null },
  people: ['Me', 'Friend'],
  rate: 350, // HUF per EUR, entered by hand (r/budapest guide: ~350, June 2026)
  marks: {}, // placeId -> { saved, visited, note }
  custom: [], // places added on this phone
  days: [blankDay(), blankDay(), blankDay()],
  expenses: [],
  drinks: [], // { id, p: 0|1, k: drink key, at }
  gone: [], // ids of deleted expenses/drinks, so a friend's link doesn't bring them back
  ach: {}, // manually ticked achievements
});

export const DRINKS = [
  { key: 'mulled', emoji: '🍷', label: 'Mulled wine' },
  { key: 'beer', emoji: '🍺', label: 'Beer' },
  { key: 'palinka', emoji: '🥃', label: 'Pálinka' },
  { key: 'unicum', emoji: '🌿', label: 'Unicum' },
  { key: 'froccs', emoji: '🥂', label: 'Fröccs' },
  { key: 'wine', emoji: '🍇', label: 'Wine' },
  { key: 'cocktail', emoji: '🍸', label: 'Cocktail' },
  { key: 'water', emoji: '💧', label: 'Water' },
];

/* ---------- validation (used on load and on import) ---------- */

const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const num = (v, min, max) => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null);

export function cleanTrip(t) {
  if (!plain(t)) return blank().trip;
  const start = isIsoDate(t.start) ? t.start : '';
  let end = isIsoDate(t.end) ? t.end : '';
  if (start && end && (end < start || daysBetween(start, end) >= MAX_DAYS)) end = '';
  const lat = num(t.lat, -90, 90);
  const lon = num(t.lon, -180, 180);
  return {
    name: str(t.name, 160).trim(),
    address: str(t.address, 300).trim(),
    start,
    end,
    lat: lat !== null && lon !== null ? lat : null,
    lon: lat !== null && lon !== null ? lon : null,
  };
}

function cleanPlace(p) {
  if (!plain(p) || typeof p.id !== 'string' || !p.id.startsWith('c-')) return null;
  const name = str(p.name, 120).trim();
  if (!name) return null;
  const lat = num(p.lat, -90, 90);
  const lon = num(p.lon, -180, 180);
  return {
    id: p.id.slice(0, 40),
    name,
    cat: CATEGORIES[p.cat] ? p.cat : 'food',
    lat: lat !== null && lon !== null ? lat : null,
    lon: lat !== null && lon !== null ? lon : null,
    desc: str(p.desc, 500).trim(),
    query: str(p.query, 200).trim() || `${name}, Budapest, Hungary`,
    custom: true,
  };
}

export function sanitize(raw) {
  const s = blank();
  if (!plain(raw)) return s;
  s.trip = cleanTrip(raw.trip);
  if (Array.isArray(raw.people)) s.people = [0, 1].map((i) => str(raw.people[i], 30).trim() || s.people[i]);
  s.rate = num(raw.rate, 1, 10000) ?? s.rate;
  s.custom = (Array.isArray(raw.custom) ? raw.custom : []).map(cleanPlace).filter(Boolean).slice(0, 300);

  const ids = new Set([...PLACES.map((p) => String(p.id)), ...s.custom.map((p) => p.id)]);
  if (plain(raw.marks)) {
    for (const [id, m] of Object.entries(raw.marks)) {
      if (!ids.has(id) || !plain(m)) continue;
      const mark = { saved: m.saved === true, visited: m.visited === true, note: str(m.note, 1000) };
      if (mark.saved || mark.visited || mark.note) s.marks[id] = mark;
    }
  }
  if (Array.isArray(raw.days) && raw.days.length) {
    s.days = raw.days.slice(0, MAX_DAYS).map((d) => ({
      items: (Array.isArray(d?.items) ? d.items : []).map(String).filter((id) => ids.has(id)).slice(0, 40),
      note: str(d?.note, 3000),
      journal: str(d?.journal, 10000),
    }));
  }
  s.expenses = (Array.isArray(raw.expenses) ? raw.expenses : [])
    .filter(plain)
    .map((e) => ({
      id: str(e.id, 40) || uid(),
      what: str(e.what, 100).trim() || 'Something',
      amount: num(e.amount, 0.01, 1e9),
      cur: e.cur === 'EUR' ? 'EUR' : 'HUF',
      payer: e.payer === 1 ? 1 : 0,
      at: str(e.at, 30),
    }))
    .filter((e) => e.amount !== null)
    .slice(0, 1000);
  const drinkKeys = new Set(DRINKS.map((d) => d.key));
  s.drinks = (Array.isArray(raw.drinks) ? raw.drinks : [])
    .filter((d) => plain(d) && drinkKeys.has(d.k))
    .map((d) => ({ id: str(d.id, 40) || uid(), p: d.p === 1 ? 1 : 0, k: d.k, at: str(d.at, 30) }))
    .slice(0, 3000);
  s.gone = (Array.isArray(raw.gone) ? raw.gone : []).map((x) => str(x, 40)).filter(Boolean).slice(-5000);
  if (plain(raw.ach)) for (const k of Object.keys(raw.ach)) if (raw.ach[k] === true) s.ach[k] = true;
  ensureDays(s);
  return s;
}

/* ---------- state + change notifications ---------- */

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : blank();
  } catch {
    return blank();
  }
}

export let state = load();
let storageOk = true;
const listeners = new Set();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false;
  }
}
export const storageWorks = () => storageOk;

/** Change state, save, and re-render. Pass { silent: true } while typing so inputs keep focus. */
export function update(fn, { silent = false } = {}) {
  fn(state);
  save();
  if (!silent) listeners.forEach((l) => l());
}
export const subscribe = (fn) => listeners.add(fn);

export function replaceAll(next) {
  state = sanitize(next);
  save();
  listeners.forEach((l) => l());
}

export function eraseAll() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  state = blank();
  listeners.forEach((l) => l());
}

export const exportJson = () =>
  JSON.stringify({ type: 'budapest-trip-backup', exported: new Date().toISOString(), data: state }, null, 2);

/* ---------- derived data ---------- */

export const allPlaces = () => [...PLACES, ...state.custom];
export const placeById = (id) => allPlaces().find((p) => String(p.id) === String(id));
export const mark = (id) => state.marks[String(id)] || { saved: false, visited: false, note: '' };

export function setMark(id, patch) {
  update((s) => {
    const m = { ...mark(id), ...patch };
    if (m.saved || m.visited || m.note) s.marks[String(id)] = m;
    else delete s.marks[String(id)];
  });
}

export function tripLength(s = state) {
  const { start, end } = s.trip;
  return start && end ? daysBetween(start, end) + 1 : 0;
}

/** Make sure there is one plan day per trip day. Extra days the user added are kept. */
export function ensureDays(s = state) {
  while (s.days.length < tripLength(s) && s.days.length < MAX_DAYS) s.days.push(blankDay());
}

export const dayDate = (i) => (state.trip.start && i < tripLength() ? addDays(state.trip.start, i) : '');

export function addDay() {
  if (state.days.length >= MAX_DAYS) return false;
  update((s) => s.days.push(blankDay()));
  return true;
}

/** Index of the trip day that is `iso`, or -1. */
export function dayIndexFor(iso) {
  if (!state.trip.start || !tripLength()) return -1;
  const i = daysBetween(state.trip.start, iso);
  return i >= 0 && i < tripLength() ? i : -1;
}

/* ---------- achievements ---------- */

export const ACHIEVEMENTS = [
  { key: 'ruin', emoji: '🍺', title: 'Ruin Bar Survivor', how: 'Visit a ruin bar', cats: ['bars'] },
  { key: 'soup', emoji: '♨️', title: 'Human Soup', how: 'Take a thermal bath', cats: ['baths'] },
  { key: 'goulash', emoji: '🍲', title: 'Goulash Connoisseur', how: 'Eat Hungarian food', cats: ['food'] },
  { key: 'mulled', emoji: '🎄', title: 'Mulled Wine Moment', how: 'Explore a Christmas market', cats: ['christmas'] },
  { key: 'aristo', emoji: '☕', title: 'Hungarian Aristocrat', how: 'Have a fancy coffee', cats: ['coffee'] },
  { key: 'ice', emoji: '⛸️', title: 'Ice Ice Baby', how: 'Go ice skating', cats: ['winter'] },
  { key: 'owl', emoji: '🪩', title: 'Night Owl', how: 'Go dancing', cats: ['clubs'] },
  { key: 'carbs', emoji: '🥐', title: 'Carb Loading', how: 'Breakfast or brunch, done properly', cats: ['breakfast', 'brunch'] },
  { key: 'lastround', emoji: '🍸', title: 'Last Round', how: 'Craft beer or a cocktail', cats: ['beer', 'cocktails'] },
  { key: 'cultured', emoji: '🏛️', title: 'Accidentally Cultured', how: 'See a landmark', cats: ['culture'] },
  { key: 'langos', emoji: '🫓', title: 'Lángos Legend', how: 'Eat a lángos', ids: ['18'] },
  { key: 'explorer', emoji: '🧭', title: 'Lost on Purpose', how: 'Visit 10 places', count: 10 },
  { key: 'szisi', emoji: '★', title: 'Szisi Would Be Proud', how: "Visit 5 of Szisi's picks", szisi: 5 },
  { key: 'palinka', emoji: '🥃', title: 'Pálinka Baptism', how: 'Log your first pálinka', drink: 'palinka', drinks: 1 },
  { key: 'hydrated', emoji: '💧', title: 'Responsible Adult', how: 'Log 6 waters between you', drink: 'water', drinks: 6 },
];

/** 'auto' if earned by visiting places or logging drinks, 'manual' if ticked by hand, '' if locked. */
export function achievementStatus(a) {
  const visited = allPlaces().filter((p) => mark(p.id).visited);
  const auto =
    (a.cats && visited.some((p) => a.cats.includes(p.cat))) ||
    (a.ids && visited.some((p) => a.ids.includes(String(p.id)))) ||
    (a.count && visited.length >= a.count) ||
    (a.szisi && visited.filter((p) => typeof p.szisi === 'string').length >= a.szisi) ||
    (a.drink && state.drinks.filter((d) => d.k === a.drink).length >= a.drinks);
  if (auto) return 'auto';
  return state.ach[a.key] ? 'manual' : '';
}

/* ---------- expenses ---------- */

export const toHuf = (e) => (e.cur === 'EUR' ? e.amount * state.rate : e.amount);

/** Positive = person 1 (index 1) owes person 0. */
export function balance() {
  const paid = [0, 0];
  for (const e of state.expenses) paid[e.payer] += toHuf(e);
  const total = paid[0] + paid[1];
  return { total, paid, diff: (paid[0] - paid[1]) / 2 };
}

/* ---------- sharing between the two phones ---------- */

export const SHARE_SECTIONS = [
  { key: 'trip', label: 'Trip details (dates, stay)' },
  { key: 'plan', label: 'The plan (days, stops, day notes)' },
  { key: 'marks', label: 'Saved, done and place notes' },
  { key: 'custom', label: 'Places we added' },
  { key: 'expenses', label: 'Expenses' },
  { key: 'drinks', label: 'Drinks tally' },
];

const DEFAULT_PEOPLE = ['Me', 'Friend'];
export const namesAreDefault = (people = state.people) => people[0] === DEFAULT_PEOPLE[0] && people[1] === DEFAULT_PEOPLE[1];

/** The payload that travels inside the share link. Journal is never included. */
export function sharePayload(sections) {
  const p = { type: 'bbd-share', v: 1, sent: new Date().toISOString(), people: state.people, gone: state.gone };
  if (sections.includes('trip')) p.trip = state.trip;
  if (sections.includes('plan')) p.days = state.days.map((d) => ({ items: d.items, note: d.note }));
  if (sections.includes('marks')) p.marks = state.marks;
  if (sections.includes('custom') || sections.includes('plan') || sections.includes('marks')) p.custom = state.custom;
  if (sections.includes('expenses')) p.expenses = state.expenses;
  if (sections.includes('drinks')) p.drinks = state.drinks;
  p.ach = state.ach;
  return p;
}

/** Combine two free-text notes without duplicating on repeated syncs. */
function mergeText(mine, theirs) {
  if (!theirs || mine === theirs || mine.includes(theirs)) return mine;
  if (!mine || theirs.includes(mine)) return theirs;
  return `${mine}\n· ${theirs}`;
}

const norm = (s) => s.trim().toLowerCase();

/**
 * Work out how the sender's person 1/2 map onto ours.
 * -> { flip: boolean, adopt: boolean, mismatch: boolean }
 */
export function peopleMapping(theirs) {
  if (!Array.isArray(theirs)) return { flip: false, adopt: false, mismatch: false };
  if (namesAreDefault()) return { flip: false, adopt: true, mismatch: false };
  const [a, b] = state.people.map(norm);
  const [x, y] = theirs.map((t) => norm(String(t)));
  if (a === x && b === y) return { flip: false, adopt: false, mismatch: false };
  if (a === y && b === x) return { flip: true, adopt: false, mismatch: false };
  return { flip: false, adopt: false, mismatch: true };
}

/** Summary for the import dialog. */
export function describePayload(raw) {
  const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const out = [];
  if (raw.trip) out.push('trip details');
  if (Array.isArray(raw.days)) out.push(n(raw.days.reduce((t, d) => t + (d.items?.length || 0), 0), 'planned stop', 'planned stops'));
  if (raw.marks) out.push(n(Object.keys(raw.marks).length, 'saved/done place', 'saved/done places'));
  if (Array.isArray(raw.expenses)) out.push(n(raw.expenses.length, 'expense', 'expenses'));
  if (Array.isArray(raw.drinks)) out.push(n(raw.drinks.length, 'drink', 'drinks'));
  if (Array.isArray(raw.custom) && raw.custom.length) out.push(n(raw.custom.length, 'added place', 'added places'));
  return out;
}

/** Merge a friend's payload into our state. planMode: 'merge' | 'theirs' | 'mine'. */
export function mergeShared(raw, { planMode = 'merge' } = {}) {
  // Validate everything through the normal sanitiser first.
  const inc = sanitize({
    trip: raw.trip,
    people: raw.people,
    marks: raw.marks,
    custom: raw.custom,
    days: raw.days,
    expenses: raw.expenses,
    drinks: raw.drinks,
    gone: raw.gone,
    ach: raw.ach,
  });
  const map = peopleMapping(raw.people);
  const who = (i) => (map.flip ? 1 - i : i);

  update((s) => {
    if (map.adopt) s.people = [...inc.people];

    const gone = new Set([...s.gone, ...inc.gone]);
    s.gone = [...gone].slice(-5000);

    if (raw.trip) {
      for (const k of ['name', 'address', 'start', 'end']) if (!s.trip[k] && inc.trip[k]) s.trip[k] = inc.trip[k];
      if (s.trip.lat === null && inc.trip.lat !== null) Object.assign(s.trip, { lat: inc.trip.lat, lon: inc.trip.lon });
      s.trip = cleanTrip(s.trip);
    }

    // Places first, so marks and plan stops can refer to them.
    const have = new Set(s.custom.map((p) => p.id));
    for (const p of inc.custom) if (!have.has(p.id)) s.custom.push(p);

    if (raw.marks) {
      for (const [id, m] of Object.entries(inc.marks)) {
        const mine = s.marks[id] || { saved: false, visited: false, note: '' };
        s.marks[id] = { saved: mine.saved || m.saved, visited: mine.visited || m.visited, note: mergeText(mine.note, m.note).slice(0, 1000) };
      }
    }

    if (Array.isArray(raw.days) && planMode !== 'mine') {
      while (s.days.length < inc.days.length) s.days.push({ items: [], note: '', journal: '' });
      inc.days.forEach((d, i) => {
        const mine = s.days[i];
        if (planMode === 'theirs') {
          mine.items = [...d.items];
          mine.note = d.note;
        } else {
          for (const id of d.items) if (!mine.items.includes(id)) mine.items.push(id);
          mine.note = mergeText(mine.note, d.note).slice(0, 3000);
        }
      });
    }

    if (Array.isArray(raw.expenses)) {
      const ids = new Set(s.expenses.map((e) => e.id));
      for (const e of inc.expenses) if (!ids.has(e.id)) s.expenses.push({ ...e, payer: who(e.payer) });
      s.expenses.sort((a, b) => a.at.localeCompare(b.at));
    }
    if (Array.isArray(raw.drinks)) {
      const ids = new Set(s.drinks.map((d) => d.id));
      for (const d of inc.drinks) if (!ids.has(d.id)) s.drinks.push({ ...d, p: who(d.p) });
      s.drinks.sort((a, b) => a.at.localeCompare(b.at));
    }
    s.expenses = s.expenses.filter((e) => !gone.has(e.id));
    s.drinks = s.drinks.filter((d) => !gone.has(d.id));

    for (const k of Object.keys(inc.ach)) s.ach[k] = true;
    ensureDays(s);
  });
  return map;
}
