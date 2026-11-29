// Weather from Open-Meteo (free, no key, no account). Only Budapest's public city-centre
// coordinates are sent, never anything about you. Cached on the phone for offline use.
// Sunrise/sunset are also computed locally, so daylight works even with no forecast.

const LAT = 47.4979;
const LON = 19.0402;
const KEY = 'bbd-weather';
const MAX_AGE = 3 * 3600 * 1000;

const URL_ =
  'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset' +
  '&hourly=temperature_2m,precipitation_probability,weather_code' +
  '&timezone=Europe%2FBudapest&forecast_days=16';

const CODES = [
  [[0], '☀️', 'Clear'],
  [[1, 2], '🌤️', 'Partly cloudy'],
  [[3], '☁️', 'Overcast'],
  [[45, 48], '🌫️', 'Fog'],
  [[51, 53, 55, 56, 57], '🌦️', 'Drizzle'],
  [[61, 63, 65, 66, 67], '🌧️', 'Rain'],
  [[71, 73, 75, 77], '🌨️', 'Snow'],
  [[80, 81, 82], '🌦️', 'Showers'],
  [[85, 86], '🌨️', 'Snow showers'],
  [[95, 96, 99], '⛈️', 'Thunderstorm'],
];
export function describe(code) {
  const hit = CODES.find(([codes]) => codes.includes(code));
  return hit ? { emoji: hit[1], label: hit[2] } : { emoji: '🌡️', label: 'Weather' };
}
export const isWet = (code) => code >= 51;

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

/** Shape the API response into { at, days: { 'YYYY-MM-DD': {...} }, hours: { 'YYYY-MM-DDTHH:00': {...} } }. */
function shape(api) {
  const days = {};
  api.daily.time.forEach((d, i) => {
    days[d] = {
      code: api.daily.weather_code[i],
      max: api.daily.temperature_2m_max[i],
      min: api.daily.temperature_2m_min[i],
      rain: api.daily.precipitation_probability_max[i],
      sunrise: api.daily.sunrise[i]?.slice(11, 16),
      sunset: api.daily.sunset[i]?.slice(11, 16),
    };
  });
  const hours = {};
  api.hourly.time.forEach((t, i) => {
    hours[t] = { temp: api.hourly.temperature_2m[i], rain: api.hourly.precipitation_probability[i], code: api.hourly.weather_code[i] };
  });
  return { at: Date.now(), days, hours };
}

let current = readCache();
export const getWeather = () => current;

/** Refresh if stale. Calls onUpdate when new data arrives. Fails silently offline. */
export async function refreshWeather(onUpdate) {
  if (current && Date.now() - current.at < MAX_AGE) return;
  if (!navigator.onLine) return;
  try {
    const res = await fetch(URL_, { cache: 'no-store' });
    if (!res.ok) return;
    current = shape(await res.json());
    try {
      localStorage.setItem(KEY, JSON.stringify(current));
    } catch {}
    onUpdate?.();
  } catch {}
}

/* ---------- sunrise / sunset, computed locally (NOAA approximation, ±2 min) ---------- */

function sunTimeUtcMinutes(iso, rising) {
  const date = new Date(iso + 'T12:00:00Z');
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const n = Math.floor((date - start) / 86400000);
  const rad = Math.PI / 180;
  const gamma = ((2 * Math.PI) / 365) * (n - 1);
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(decl)) - Math.tan(LAT * rad) * Math.tan(decl)) / rad;
  return 720 - 4 * (LON + (rising ? ha : -ha)) - eqTime;
}

/** Budapest's UTC offset in minutes on a given date (60 in winter, 120 in summer). */
function budapestOffset(iso) {
  const d = new Date(iso + 'T12:00:00Z');
  const local = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Budapest', hour: '2-digit', hourCycle: 'h23' }).format(d);
  return (Number(local) - 12) * 60;
}

const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(Math.round(min % 60)).padStart(2, '0')}`;

/** { sunrise: 'HH:MM', sunset: 'HH:MM' } in Budapest time. Uses the forecast when present. */
export function sunTimes(iso) {
  const f = current?.days?.[iso];
  if (f?.sunrise && f?.sunset) return { sunrise: f.sunrise, sunset: f.sunset };
  const off = budapestOffset(iso);
  return { sunrise: hhmm(sunTimeUtcMinutes(iso, true) + off), sunset: hhmm(sunTimeUtcMinutes(iso, false) + off) };
}

export const toMinutes = (hm) => {
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
};
