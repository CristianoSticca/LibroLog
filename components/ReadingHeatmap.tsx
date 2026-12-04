'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useReadingSessions } from '@/context/ReadingSessionsContext';
import { useBooks } from '@/context/BooksContext';
import { formatDayKey, formatDuration, todayKey } from '@/lib/forecast';

const DAY_MS = 86_400_000;
const MONTHS = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
const WEEKDAYS = ['L', '', 'M', '', 'V', '', 'D'];
const LEVELS = [
  'bg-[#ebe8e3] dark:bg-[#2c2c28]',
  'bg-[#d0e9d4] dark:bg-[#2e3d30]',
  'bg-[#97b59d] dark:bg-[#4a6b51]',
  'bg-[#4e7a58] dark:bg-[#7fa287]',
  'bg-[#162b1d] dark:bg-[#b4cdb8]',
];

interface DayInfo {
  pages: number;
  minutes: number;
  bookIds: Set<string>;
}

function keyOf(t: number) {
  return new Date(t).toISOString().split('T')[0];
}

function level(pages: number): number {
  if (pages <= 0) return 0;
  if (pages < 15) return 1;
  if (pages < 30) return 2;
  if (pages < 60) return 3;
  return 4;
}

export default function ReadingHeatmap() {
  const { sessions } = useReadingSessions();
  const { getBook } = useBooks();
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [selected, setSelected] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Su schermi stretti mostra subito le settimane più recenti dell'anno in corso.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = year === thisYear ? el.scrollWidth : 0;
  }, [year, thisYear]);

  const byDay = useMemo(() => {
    const map = new Map<string, DayInfo>();
    for (const s of sessions) {
      const d = map.get(s.sessionDate) ?? { pages: 0, minutes: 0, bookIds: new Set<string>() };
      d.pages += Math.max(0, s.pagesRead);
      d.minutes += s.minutes ?? 0;
      d.bookIds.add(s.bookId);
      map.set(s.sessionDate, d);
    }
    return map;
  }, [sessions]);

  const years = useMemo(() => {
    const set = new Set<number>([thisYear]);
    sessions.forEach(s => set.add(parseInt(s.sessionDate.slice(0, 4))));
    return [...set].filter(Boolean).sort((a, b) => a - b);
  }, [sessions, thisYear]);

  const grid = useMemo(() => {
    const start = Date.UTC(year, 0, 1);
    const end = Date.UTC(year, 11, 31);
    const startDow = (new Date(start).getUTCDay() + 6) % 7; // 0 = lunedì
    const gridStart = start - startDow * DAY_MS;
    const weeks: { key: string; inYear: boolean }[][] = [];
    const monthStarts: { week: number; label: string }[] = [];
    for (let t = gridStart, w = 0; t <= end; w++) {
      const col: { key: string; inYear: boolean }[] = [];
      for (let d = 0; d < 7; d++, t += DAY_MS) {
        const key = keyOf(t);
        const inYear = t >= start && t <= end;
        if (inYear && key.endsWith('-01')) monthStarts.push({ week: w, label: MONTHS[parseInt(key.slice(5, 7)) - 1] });
        col.push({ key, inYear });
      }
      weeks.push(col);
    }

    // Statistiche dell'anno
    const prefix = `${year}-`;
    const days = [...byDay.entries()].filter(([k, v]) => k.startsWith(prefix) && v.pages > 0).map(([k]) => k).sort();
    let longest = 0, run = 0, prev = 0;
    for (const k of days) {
      const t = Date.parse(k + 'T00:00:00Z');
      run = prev && t - prev === DAY_MS ? run + 1 : 1;
      longest = Math.max(longest, run);
      prev = t;
    }
    const pages = days.reduce((s, k) => s + (byDay.get(k)?.pages ?? 0), 0);
    const minutes = days.reduce((s, k) => s + (byDay.get(k)?.minutes ?? 0), 0);
    return { weeks, monthStarts, readingDays: days.length, longest, pages, minutes };
  }, [year, byDay]);

  const today = todayKey();
  const sel = selected ? byDay.get(selected) : undefined;
  const yearIdx = years.indexOf(year);

  return (
    <div className="bg-[#f6f3ee] dark:bg-[#1c1c19] p-6 rounded-xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-serif text-2xl text-[#162b1d] dark:text-[#b4cdb8]">Giorni di lettura</h3>
        <div className="flex items-center gap-1">
          <button
            disabled={yearIdx <= 0}
            onClick={() => { setYear(years[yearIdx - 1]); setSelected(null); }}
            className="w-8 h-8 rounded-full flex items-center justify-center disabled:opacity-30 hover:bg-[#ebe8e3] dark:hover:bg-[#2c2c28]"
            aria-label="Anno precedente"
          >
            <span className="material-symbols-outlined text-lg">chevron_left</span>
          </button>
          <span className="text-sm font-semibold w-12 text-center">{year}</span>
          <button
            disabled={yearIdx >= years.length - 1}
            onClick={() => { setYear(years[yearIdx + 1]); setSelected(null); }}
            className="w-8 h-8 rounded-full flex items-center justify-center disabled:opacity-30 hover:bg-[#ebe8e3] dark:hover:bg-[#2c2c28]"
            aria-label="Anno successivo"
          >
            <span className="material-symbols-outlined text-lg">chevron_right</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-5">
        <Metric value={grid.readingDays} label="giorni di lettura" />
        <Metric value={grid.longest} label="serie più lunga" />
        <Metric value={grid.minutes > 0 ? formatDuration(grid.minutes) : grid.pages} label={grid.minutes > 0 ? 'di lettura' : 'pagine'} />
      </div>

      <div ref={scrollRef} className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="inline-flex flex-col gap-1">
          {/* Mesi */}
          <div className="relative h-4 ml-5">
            {grid.monthStarts.map(m => (
              <span key={m.label} className="absolute text-[10px] text-[#74777d]" style={{ left: m.week * 14 }}>{m.label}</span>
            ))}
          </div>
          <div className="flex gap-[2px]">
            <div className="flex flex-col gap-[2px] w-4 mr-1">
              {WEEKDAYS.map((d, i) => (
                <span key={i} className="h-3 text-[9px] leading-3 text-[#74777d]">{d}</span>
              ))}
            </div>
            {grid.weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[2px]">
                {week.map(({ key, inYear }) => {
                  if (!inYear) return <span key={key} className="w-3 h-3" />;
                  const info = byDay.get(key);
                  const lvl = level(info?.pages ?? 0);
                  const future = key > today;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelected(key === selected ? null : key)}
                      title={`${formatDayKey(key, { day: 'numeric', month: 'short' })}: ${info?.pages ?? 0} pagine`}
                      className={`w-3 h-3 rounded-[3px] ${LEVELS[lvl]} ${future ? 'opacity-40' : ''} ${key === selected ? 'ring-2 ring-[#4e6073]' : ''}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 mt-2 text-[10px] text-[#74777d]">
        meno
        {LEVELS.map((c, i) => <span key={i} className={`w-3 h-3 rounded-[3px] ${c}`} />)}
        più
      </div>

      {selected && (
        <div className="mt-4 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-xl px-4 py-3 text-sm">
          <p className="font-semibold text-[#162b1d] dark:text-[#b4cdb8] capitalize">{formatDayKey(selected)}</p>
          {sel && sel.pages > 0 ? (
            <>
              <p className="text-[#43474c] dark:text-[#9e9e9b] text-xs mt-1">
                {sel.pages} pagine{sel.minutes > 0 ? ` in ${formatDuration(sel.minutes)}` : ''}
              </p>
              <p className="text-[#74777d] text-xs mt-1 truncate">
                {[...sel.bookIds].map(id => getBook(id)?.title).filter(Boolean).join(' · ')}
              </p>
            </>
          ) : (
            <p className="text-[#74777d] text-xs mt-1">Nessuna lettura registrata.</p>
          )}
        </div>
      )}
    </div>
  );
}

function Metric({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-xl px-3 py-2 text-center">
      <p className="font-serif text-xl font-bold text-[#162b1d] dark:text-[#b4cdb8]">{value}</p>
      <p className="text-[10px] text-[#74777d] leading-tight">{label}</p>
    </div>
  );
}
