/** ISO date YYYY-MM-DD ↔ German display TT.MM.JJJJ */

const DATE_DIGIT_LIMIT = 8;

export function extractDateDigits(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, DATE_DIGIT_LIMIT);
}

/** Formats up to 8 digits as TT.MM.JJJJ while typing. */
export function formatDateDigits(digits: string): string {
  const d = extractDateDigits(digits);
  if (!d) return "";
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}.${d.slice(2)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 4)}.${d.slice(4)}`;
}

/** Normalizes typed or pasted input to TT.MM.JJJJ display format. */
export function formatDateInput(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed) && isValidIsoDate(trimmed)) {
    return isoToDisplay(trimmed);
  }
  return formatDateDigits(trimmed);
}

export function isoToDisplay(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function isValidIsoDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

/** Parses TT.MM.JJJJ, TT/MM/JJJJ, or YYYY-MM-DD. Returns null if invalid, "" if empty. */
export function parseDateInput(raw: string): string | null {
  const s = raw.trim();
  if (!s) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return isValidIsoDate(s) ? s : null;
  }

  const match = s.match(/^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{2,4})$/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  let year = Number(match[3]);
  if (year < 100) year += year >= 30 ? 1900 : 2000;

  const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return isValidIsoDate(iso) ? iso : null;
}
