/**
 * Small, dependency-free date helpers.
 * Dates are always constructed in local time so the wedding day never shifts
 * because of a visitor's time zone.
 */

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function parseIsoDate(iso) {
  const [year, month, day] = String(iso).split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function getWeddingDateInfo(iso) {
  const date = parseIsoDate(iso);
  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();

  const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(date);
  const weekdayShort = new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(date);
  const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(date);
  const monthShort = new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date);

  const pad = (value) => String(value).padStart(2, '0');

  return {
    date,
    day,
    month,
    year,
    weekday,
    weekdayShort,
    monthName,
    monthShort,
    dotted: `${pad(day)} · ${pad(month + 1)} · ${year}`,
    slashed: `${pad(day)} / ${pad(month + 1)} / ${year}`,
    long: `${weekday}, ${day} ${monthName} ${year}`,
    longNoWeekday: `${day} ${monthName} ${year}`,
    ordinalDay: ordinal(day),
  };
}

function ordinal(n) {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/**
 * Builds a Sunday-first month grid. Empty cells are `null`.
 */
export function buildMonthGrid(year, month) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

/**
 * Resolve the marker start day for the calendar animation.
 * - Must be a valid day in the displayed month.
 * - Must not be after the wedding day (clamped to wedding day).
 * - Falls back to wedding day when config is missing/invalid.
 */
export function resolveMarkerStartDay(startIso, weddingIso) {
  const wedding = getWeddingDateInfo(weddingIso);
  const fallback = wedding.day;
  if (!startIso) return fallback;
  const start = parseIsoDate(startIso);
  if (Number.isNaN(start.getTime())) return fallback;
  // Only meaningful when marker is in the same displayed month/year.
  if (start.getFullYear() !== wedding.year || start.getMonth() !== wedding.month) return fallback;
  const day = start.getDate();
  const maxDay = new Date(wedding.year, wedding.month + 1, 0).getDate();
  if (day < 1 || day > maxDay) return fallback;
  return Math.min(day, wedding.day);
}

export function formatEventDate(iso) {
  if (!iso) return '';
  const info = getWeddingDateInfo(iso);
  return info.long;
}
