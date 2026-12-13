// INR formatting + date helpers (en-IN).

const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrWithPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a number as Indian Rupees. Whole amounts render without paise
 * (e.g. ₹1,250); fractional amounts keep two decimals (e.g. ₹12,500.50).
 */
export function formatINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? inrWhole.format(rounded) : inrWithPaise.format(rounded);
}

const inrNumber = new Intl.NumberFormat('en-IN');

/** Plain grouped number without the currency symbol. */
export function formatNumber(value: number): string {
  return inrNumber.format(value);
}

/** Today's date as an ISO YYYY-MM-DD string in local time. */
export function todayISO(): string {
  return toISODate(new Date());
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parse an ISO date (YYYY-MM-DD) to a local Date at midnight, or null if invalid. */
export function parseISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(year, month - 1, day);
  // Reject impossible dates that JS rolled over (e.g. 2026-02-30 → March).
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return d;
}

/** Numeric date in dd/mm/yyyy. Falls back to the raw string when unparseable. */
export function formatDate(iso: string): string {
  const d = parseISODate(iso);
  if (!d) return iso;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/** ISO (yyyy-mm-dd) → dd/mm/yyyy for display, or '' when unparseable. */
export function isoToDMY(iso: string): string {
  const d = parseISODate(iso);
  if (!d) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/** dd/mm/yyyy → ISO (yyyy-mm-dd), or null when incomplete/not a real date. */
export function dmyToISO(dmy: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dmy.trim());
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const monthYear = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });

/** e.g. "December 2026" — for calendar headers. */
export function formatMonthYear(d: Date): string {
  return monthYear.format(d);
}

const longDate = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** e.g. "Friday, 11 December 2026" — for the selected-day header. */
export function formatLongDate(iso: string): string {
  const d = parseISODate(iso);
  return d ? longDate.format(d) : iso;
}

const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'short' });
export function weekdayShort(iso: string): string {
  const d = parseISODate(iso);
  return d ? weekday.format(d) : '';
}

/** Whole days between two local dates (b - a), ignoring time-of-day. */
export function daysBetween(a: Date, b: Date): number {
  const start = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const end = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return Math.round((end - start) / 86_400_000);
}
