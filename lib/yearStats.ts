import type { Book } from './types';

/** Periodo mostrato nelle statistiche: un anno solare o tutti gli anni. */
export type StatsPeriod = number | 'all';

export const MONTHS = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

const DAY_MS = 86_400_000;

/**
 * Anno e mese (0-11) di una data ISO. Una data semplice (YYYY-MM-DD) si legge
 * così com'è, senza passare dal fuso orario; una data con orario usa l'ora locale.
 */
export function yearMonthOf(iso: string): { year: number; month: number } | null {
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (plain) return { year: Number(plain[1]), month: Number(plain[2]) - 1 };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return { year: d.getFullYear(), month: d.getMonth() };
}

function isLeap(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Anni che hanno dati (libri finiti o sessioni), più l'anno in corso, in ordine crescente. */
export function availableYears(books: Book[], sessionDates: string[], now: Date): number[] {
  const set = new Set<number>([now.getFullYear()]);
  for (const b of books) {
    if (b.status !== 'read' || !b.endDate) continue;
    const ym = yearMonthOf(b.endDate);
    if (ym) set.add(ym.year);
  }
  for (const d of sessionDates) {
    const y = parseInt(d.slice(0, 4));
    if (y) set.add(y);
  }
  return [...set].sort((a, b) => a - b);
}

export interface PeriodStats {
  period: StatsPeriod;
  /** Libri letti nel periodo (per data di fine). */
  read: Book[];
  totalPages: number;
  avgRating: number;
  avgDays: number;
  /** Anno: libri per mese (12 valori). Sempre: libri per anno. */
  chart: { label: string; short: string; value: number }[];
  recordLabel: string | null;
  recordIndices: number[];
  recordValue: number;
  /** Variazione rispetto al mese precedente: solo per l'anno in corso. */
  monthDelta: number | null;
  /** Pagine al giorno: solo per un anno. */
  avgPagesPerDay: number | null;
  topGenres: [string, number][];
  totalGenreBooks: number;
  topAuthors: [string, number][];
  bestRated: Book[];
}

export function computePeriodStats(books: Book[], period: StatsPeriod, now: Date): PeriodStats {
  const allRead = books.filter(b => b.status === 'read');
  const dated = allRead
    .map(b => ({ b, ym: b.endDate ? yearMonthOf(b.endDate) : null }));

  const read = period === 'all'
    ? allRead
    : dated.filter(x => x.ym?.year === period).map(x => x.b);

  const totalPages = read.reduce((s, b) => s + (b.pages || 0), 0);
  const rated = read.filter(b => b.rating);
  const avgRating = rated.length > 0 ? rated.reduce((s, b) => s + (b.rating || 0), 0) / rated.length : 0;

  // Grafico: mesi dell'anno, oppure anni per "Sempre"
  let chart: PeriodStats['chart'];
  if (period === 'all') {
    const years = availableYears(books, [], now).filter(y => y <= now.getFullYear());
    const counts = new Map<number, number>();
    dated.forEach(x => { if (x.ym) counts.set(x.ym.year, (counts.get(x.ym.year) || 0) + 1); });
    const first = years.find(y => (counts.get(y) || 0) > 0) ?? now.getFullYear();
    chart = years.filter(y => y >= first).map(y => ({ label: String(y), short: `'${String(y).slice(2)}`, value: counts.get(y) || 0 }));
  } else {
    const byMonth: number[] = Array(12).fill(0);
    dated.forEach(x => { if (x.ym?.year === period) byMonth[x.ym.month]++; });
    chart = MONTHS.map((m, i) => ({ label: m, short: m[0], value: byMonth[i] }));
  }

  const recordValue = Math.max(0, ...chart.map(c => c.value));
  const recordIndices = recordValue > 0 ? chart.map((c, i) => (c.value === recordValue ? i : -1)).filter(i => i >= 0) : [];
  const recordLabel = recordIndices.length > 0 ? chart[recordIndices[0]].label : null;

  // Confronto con il mese precedente (a gennaio: dicembre dell'anno prima)
  let monthDelta: number | null = null;
  if (period === now.getFullYear()) {
    const m = now.getMonth();
    const prevYear = m === 0 ? period - 1 : period;
    const prevMonth = m === 0 ? 11 : m - 1;
    const count = (y: number, mo: number) => dated.filter(x => x.ym?.year === y && x.ym.month === mo).length;
    monthDelta = count(period, m) - count(prevYear, prevMonth);
  }

  // Durata media di lettura
  const durations = read
    .filter(b => b.startDate && b.endDate)
    .map(b => Math.round((new Date(b.endDate!).getTime() - new Date(b.startDate!).getTime()) / DAY_MS))
    .filter(d => d > 0);
  const avgDays = durations.length > 0 ? Math.round(durations.reduce((s, d) => s + d, 0) / durations.length) : 0;

  // Pagine al giorno: anno in corso sui giorni trascorsi, anni passati su tutto l'anno
  let avgPagesPerDay: number | null = null;
  if (period !== 'all') {
    let days: number;
    if (period === now.getFullYear()) {
      days = Math.ceil((now.getTime() - new Date(period, 0, 1).getTime()) / DAY_MS);
    } else if (period < now.getFullYear()) {
      days = isLeap(period) ? 366 : 365;
    } else {
      days = 0;
    }
    avgPagesPerDay = days > 0 ? Math.round(totalPages / days) : 0;
  }

  // Generi
  const genreCount: Record<string, number> = {};
  read.forEach(b => {
    b.genres?.forEach(g => {
      const genre = g.split(' / ')[0].split(' & ')[0].trim();
      genreCount[genre] = (genreCount[genre] || 0) + 1;
    });
  });
  const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const totalGenreBooks = topGenres.reduce((s, [, c]) => s + c, 0);

  // Autori più letti
  const authorCount: Record<string, number> = {};
  read.forEach(b => { authorCount[b.author] = (authorCount[b.author] || 0) + 1; });
  const topAuthors = Object.entries(authorCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const bestRated = [...read].filter(b => b.rating).sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 5);

  return {
    period, read, totalPages, avgRating, avgDays, chart, recordLabel, recordIndices, recordValue,
    monthDelta, avgPagesPerDay, topGenres, totalGenreBooks, topAuthors, bestRated,
  };
}
