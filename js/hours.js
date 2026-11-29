// Tiny parser for the OpenStreetMap `opening_hours` strings in places.js.
// Handles: "Mo-Fr 10:00-22:00; Sa,Su 12:00-02:00", "24/7", "off", wrapped ranges (Su-Th),
// split shifts (06:00-12:00, 15:00-21:00), times past midnight, and later rules overriding earlier ones.
// Anything it doesn't understand returns null (= "hours unknown"), never a guess.
// All times are Budapest wall-clock time. Day index: 0 = Monday … 6 = Sunday.

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const cache = new Map();

const toMin = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const fmt = (min) => {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

function parseDays(spec) {
  const days = new Set();
  for (const part of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    const [a, b] = part.split('-').map((s) => DAYS.indexOf(s.trim()));
    if (a < 0 || (b !== undefined && b < 0)) return null;
    if (b === undefined) days.add(a);
    else for (let i = a; ; i = (i + 1) % 7) {
      days.add(i);
      if (i === b) break;
    }
  }
  return days;
}

/** -> array of 7 lists of [start, end] minutes (end may exceed 1440), or null. */
export function parseHours(str) {
  if (!str) return null;
  if (cache.has(str)) return cache.get(str);
  let week = null;
  try {
    // Public-holiday rules are ignored (no Hungarian public holidays fall on the trip dates).
    const clean = str.replace(/(^|;)\s*PH\b[^;]*/g, '$1').replace(/;\s*;/g, ';').replace(/^\s*;|;\s*$/g, '').trim();
    if (clean === '24/7') week = Array.from({ length: 7 }, () => [[0, 1440]]);
    else {
      week = Array.from({ length: 7 }, () => []);
      const RULE = /((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)?((?:\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}\s*,?\s*)+|off|closed)/g;
      let consumed = '';
      for (const m of clean.matchAll(RULE)) {
        consumed += m[0];
        const days = m[1] ? parseDays(m[1].replace(/,\s*$/, '')) : new Set([0, 1, 2, 3, 4, 5, 6]);
        if (!days) throw new Error('days');
        const ranges =
          m[2] === 'off' || m[2] === 'closed'
            ? []
            : m[2].split(',').map((r) => r.trim()).filter(Boolean).map((r) => {
                const [s, e] = r.split('-').map((x) => toMin(x.trim()));
                return [s, e <= s ? e + 1440 : e];
              });
        for (const d of days) week[d] = ranges; // later rules override earlier ones for those days
      }
      // If big chunks of the string weren't understood (months, dates, events), don't pretend.
      if (clean.replace(/[\s;,]/g, '').length - consumed.replace(/[\s;,]/g, '').length > 2) week = null;
    }
  } catch {
    week = null;
  }
  cache.set(str, week);
  return week;
}

/** Budapest wall-clock now as { day, min }. `?now=2026-12-11T23:30` overrides for testing. */
export function budapestNow() {
  const forced = new URLSearchParams(location.search).get('now');
  if (forced && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(forced)) {
    const d = new Date(forced + ':00Z');
    return { day: (d.getUTCDay() + 6) % 7, min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Budapest', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return { day: DAY_NAMES.indexOf(parts.weekday), min: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** The interval containing (day, min), if any. Checks the previous day's after-midnight hours too. */
function openInterval(week, day, min) {
  for (const [s, e] of week[day]) if (min >= s && min < e) return { end: e - min };
  const prev = (day + 6) % 7;
  for (const [s, e] of week[prev]) if (e > 1440 && min + 1440 >= s && min + 1440 < e) return { end: e - 1440 - min };
  return null;
}

function nextOpening(week, day, min) {
  for (let i = 0; i < 7; i++) {
    const d = (day + i) % 7;
    const starts = week[d].map(([s]) => s).filter((s) => i > 0 || s > min).sort((a, b) => a - b);
    if (starts.length) return { inDays: i, day: d, at: starts[0] };
  }
  return null;
}

/**
 * Status of a place right now (or at `when`).
 * -> null when hours are unknown, else { open, soon, label }.
 */
export function hoursStatus(place, when) {
  const week = parseHours(place.hours);
  if (!week) return null;
  when ??= budapestNow();
  const open = openInterval(week, when.day, when.min);
  if (open) {
    if (place.hours === '24/7') return { open: true, soon: false, label: 'Open 24/7' };
    const closes = fmt(when.min + open.end);
    return { open: true, soon: open.end <= 45, label: open.end <= 45 ? `Closes soon · ${closes}` : `Open · until ${closes}` };
  }
  const next = nextOpening(week, when.day, when.min);
  if (!next) return { open: false, soon: false, label: 'Closed' };
  const when2 = next.inDays === 0 ? fmt(next.at) : next.inDays === 1 ? `tomorrow ${fmt(next.at)}` : `${DAY_NAMES[next.day]} ${fmt(next.at)}`;
  return { open: false, soon: false, label: `Closed · opens ${when2}` };
}

/** Is it open at 1am tonight? (Before 6am, "tonight" means the night we're already in.) */
export function openLate(place, when) {
  const week = parseHours(place.hours);
  if (!week) return false;
  when ??= budapestNow();
  const day = when.min < 360 ? when.day : (when.day + 1) % 7;
  return !!openInterval(week, day, 60);
}

/** Readable hours for the detail sheet. */
export const prettyHours = (str) =>
  str
    .replace(/(^|;)\s*PH\b[^;]*/g, '$1')
    .split(/;\s*/)
    .filter(Boolean);
