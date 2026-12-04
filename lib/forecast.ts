import { Book, ReadingSession } from './types';

const DAY_MS = 86_400_000;
const RECENT_WINDOW_DAYS = 21;

/** Data odierna nello stesso formato usato per `sessionDate` (YYYY-MM-DD, UTC). */
export function todayKey(): string {
  return new Date().toISOString().split('T')[0];
}

function keyToTime(key: string): number {
  return new Date(key + 'T00:00:00Z').getTime();
}

function addDays(key: string, days: number): string {
  return new Date(keyToTime(key) + days * DAY_MS).toISOString().split('T')[0];
}

export interface Pace {
  /** Pagine lette in media nei giorni in cui leggi. */
  pagesPerReadingDay: number;
  /** Pagine medie per giorno di calendario (tiene conto dei giorni senza lettura). */
  pagesPerCalendarDay: number;
  /** Numero di giorni di lettura su cui si basa il ritmo. */
  readingDays: number;
  /** Pagine all'ora, se hai registrato i minuti. */
  pagesPerHour: number | null;
}

/**
 * Ritmo di lettura calcolato dalle sessioni registrate.
 * Usa le ultime 3 settimane se contengono almeno 2 giorni di lettura,
 * altrimenti tutte le sessioni passate.
 */
export function computePace(sessions: ReadingSession[], today = todayKey()): Pace | null {
  const valid = sessions.filter(s => s.pagesRead > 0 && s.sessionDate <= today);
  if (valid.length === 0) return null;

  const windowStart = addDays(today, -(RECENT_WINDOW_DAYS - 1));
  const recent = valid.filter(s => s.sessionDate >= windowStart);
  const recentDays = new Set(recent.map(s => s.sessionDate));
  const subset = recentDays.size >= 2 ? recent : valid;

  const days = new Set(subset.map(s => s.sessionDate));
  const totalPages = subset.reduce((sum, s) => sum + s.pagesRead, 0);
  const firstDay = [...days].sort()[0];
  const spanDays = Math.max(1, Math.round((keyToTime(today) - keyToTime(firstDay)) / DAY_MS) + 1);
  // Con un solo giorno di lettura non sappiamo ogni quanto leggi: assumiamo tutti i giorni.
  const frequency = days.size >= 2 ? Math.min(1, days.size / spanDays) : 1;

  const pagesPerReadingDay = totalPages / days.size;

  const timed = valid.filter(s => s.minutes && s.minutes > 0);
  const minutes = timed.reduce((sum, s) => sum + (s.minutes ?? 0), 0);
  const timedPages = timed.reduce((sum, s) => sum + s.pagesRead, 0);

  return {
    pagesPerReadingDay,
    pagesPerCalendarDay: pagesPerReadingDay * frequency,
    readingDays: days.size,
    pagesPerHour: minutes > 0 ? (timedPages / minutes) * 60 : null,
  };
}

export interface Forecast {
  remainingPages: number;
  /** Data prevista di fine (YYYY-MM-DD). */
  finishDate: string;
  daysLeft: number;
  /** Quante sessioni (giorni di lettura) servono ancora. */
  readingDaysLeft: number;
  /** Minuti di lettura stimati per finire, se noti i minuti delle sessioni. */
  minutesLeft: number | null;
  pace: Pace;
  /** 'book' = ritmo su questo libro; 'global' = ritmo generale (libro appena iniziato). */
  basis: 'book' | 'global';
  /** Bassa se ci sono meno di 3 giorni di lettura alla base. */
  confidence: 'low' | 'ok';
}

export function forecastBook(
  book: Pick<Book, 'id' | 'pages' | 'currentPage'>,
  allSessions: ReadingSession[],
  today = todayKey(),
): Forecast | null {
  const remainingPages = (book.pages || 0) - (book.currentPage || 0);
  if (!book.pages || remainingPages <= 0) return null;

  let basis: Forecast['basis'] = 'book';
  let pace = computePace(allSessions.filter(s => s.bookId === book.id), today);
  if (!pace) {
    basis = 'global';
    pace = computePace(allSessions, today);
  }
  if (!pace || pace.pagesPerCalendarDay <= 0) return null;

  const daysLeft = Math.max(1, Math.ceil(remainingPages / pace.pagesPerCalendarDay));
  const readingDaysLeft = Math.max(1, Math.ceil(remainingPages / pace.pagesPerReadingDay));

  // Per il tempo preferisci il ritmo pagine/ora del libro, se c'è.
  const pph = pace.pagesPerHour ?? computePace(allSessions, today)?.pagesPerHour ?? null;

  return {
    remainingPages,
    finishDate: addDays(today, daysLeft),
    daysLeft,
    readingDaysLeft,
    minutesLeft: pph && pph > 0 ? Math.round((remainingPages / pph) * 60) : null,
    pace,
    basis,
    confidence: pace.readingDays >= 3 ? 'ok' : 'low',
  };
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function formatDayKey(key: string, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }): string {
  return new Date(key + 'T12:00:00Z').toLocaleDateString('it-IT', opts);
}
