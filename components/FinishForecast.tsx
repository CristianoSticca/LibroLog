'use client';

import { useMemo } from 'react';
import { Book } from '@/lib/types';
import { useReadingSessions } from '@/context/ReadingSessionsContext';
import { forecastBook, formatDayKey, formatDuration } from '@/lib/forecast';

interface Props {
  book: Book;
}

export default function FinishForecast({ book }: Props) {
  const { sessions } = useReadingSessions();
  const forecast = useMemo(() => forecastBook(book, sessions), [book, sessions]);

  if (book.status !== 'reading' || !book.pages) return null;

  if (!forecast) {
    return (
      <div className="bg-[#f6f3ee] dark:bg-[#1c1c19] rounded-2xl p-5 mb-4">
        <h3 className="text-xs uppercase tracking-widest text-[#4e6073] mb-2">Previsione di fine</h3>
        <p className="text-sm text-[#74777d]">
          Registra qualche sessione (pagina raggiunta ed eventualmente i minuti) e qui vedrai quando finirai il libro.
        </p>
      </div>
    );
  }

  const { pace } = forecast;
  const when = forecast.daysLeft === 1 ? 'domani' : formatDayKey(forecast.finishDate);

  return (
    <div className="bg-[#f6f3ee] dark:bg-[#1c1c19] rounded-2xl p-5 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs uppercase tracking-widest text-[#4e6073]">Previsione di fine</h3>
        {forecast.confidence === 'low' && (
          <span className="text-[10px] font-semibold bg-[#ffdbce] text-[#392117] px-2 py-0.5 rounded-full">stima provvisoria</span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="material-symbols-outlined text-3xl text-[#162b1d] dark:text-[#b4cdb8]">event_available</span>
        <div className="min-w-0">
          <p className="font-serif text-xl text-[#162b1d] dark:text-[#b4cdb8] leading-tight">
            Finirai {forecast.daysLeft === 1 ? '' : 'intorno a '}<span className="font-semibold">{when}</span>
          </p>
          <p className="text-xs text-[#74777d] mt-1">
            tra {forecast.daysLeft} giorn{forecast.daysLeft === 1 ? 'o' : 'i'} · mancano {forecast.remainingPages} pagine
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4">
        <Stat label="pag. per sessione" value={Math.round(pace.pagesPerReadingDay)} />
        <Stat label="sessioni ancora" value={forecast.readingDaysLeft} />
        <Stat label="tempo ancora" value={forecast.minutesLeft != null ? formatDuration(forecast.minutesLeft) : '—'} />
      </div>
      <p className="text-[10px] text-[#74777d] mt-3">
        {forecast.basis === 'book'
          ? `Calcolata sulle tue sessioni di questo libro (${pace.readingDays} giorn${pace.readingDays === 1 ? 'o' : 'i'} di lettura).`
          : 'Non hai ancora sessioni su questo libro: uso il tuo ritmo generale.'}
        {forecast.minutesLeft == null && ' Aggiungi i minuti alle sessioni per stimare anche il tempo.'}
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-xl px-3 py-2 text-center">
      <p className="font-semibold text-sm text-[#162b1d] dark:text-[#b4cdb8]">{value}</p>
      <p className="text-[10px] text-[#74777d] leading-tight">{label}</p>
    </div>
  );
}
