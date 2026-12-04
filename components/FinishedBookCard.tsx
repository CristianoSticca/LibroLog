'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Book } from '@/lib/types';
import { useReadingSessions } from '@/context/ReadingSessionsContext';
import { useQuotes } from '@/context/QuotesContext';

interface Props {
  book: Book;
  onClose: () => void;
}

const W = 1080;
const H = 1350;
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

const THEMES = [
  { id: 'bosco', label: 'Bosco', bg: '#162b1d', blob: '#2c4132', fg: '#fcf9f4', muted: '#b4cdb8', accent: '#d0e9d4', chip: 'rgba(255,255,255,0.08)' },
  { id: 'carta', label: 'Carta', bg: '#fcf9f4', blob: '#d0e9d4', fg: '#162b1d', muted: '#4e6073', accent: '#162b1d', chip: 'rgba(22,43,29,0.06)' },
  { id: 'tramonto', label: 'Tramonto', bg: '#fdf0e8', blob: '#ffdbce', fg: '#392117', muted: '#8a5a44', accent: '#c84060', chip: 'rgba(57,33,23,0.06)' },
] as const;
type Theme = (typeof THEMES)[number];

interface CardStats {
  pages: number;
  days: number | null;
  minutes: number;
  readingDays: number;
}

async function loadCover(url: string): Promise<HTMLImageElement | null> {
  if (!url) return null;
  try {
    const res = await fetch(`/api/proxy-image?url=${encodeURIComponent(url)}`);
    if (!res.ok) return null;
    const blobUrl = URL.createObjectURL(await res.blob());
    return await new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = blobUrl;
    });
  } catch {
    return null;
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  const consumed = lines.join(' ').split(/\s+/).length;
  if (consumed < words.length) {
    let last = lines[lines.length - 1];
    while (ctx.measureText(last + '…').width > maxWidth && last.includes(' ')) last = last.slice(0, last.lastIndexOf(' '));
    lines[lines.length - 1] = last + '…';
  }
  return lines;
}

function draw(ctx: CanvasRenderingContext2D, book: Book, stats: CardStats, theme: Theme, cover: HTMLImageElement | null, quote: string | null) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);

  // Forme decorative
  ctx.fillStyle = theme.blob;
  ctx.beginPath(); ctx.ellipse(W - 80, 120, 320, 260, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(60, H - 140, 260, 220, -0.3, 0, Math.PI * 2); ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Intestazione
  ctx.fillStyle = theme.muted;
  ctx.font = `600 30px ${SANS}`;
  ctx.fillText('HO FINITO DI LEGGERE', W / 2, 110);

  // Copertina
  const quoteMode = !!quote;
  const cw = quoteMode ? 260 : 380;
  const ch = cw * 1.5;
  const cx = (W - cw) / 2;
  const cy = 160;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 16); ctx.closePath();
  ctx.fillStyle = theme.chip;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 16); ctx.clip();
  if (cover) {
    ctx.drawImage(cover, cx, cy, cw, ch);
  } else {
    ctx.fillStyle = theme.blob;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = theme.fg;
    ctx.font = `italic 600 40px ${SERIF}`;
    wrap(ctx, book.title, cw - 50, 5).forEach((l, i) => ctx.fillText(l, W / 2, cy + 120 + i * 52));
  }
  ctx.restore();

  // Titolo e autore
  let y = cy + ch + 90;
  ctx.fillStyle = theme.fg;
  ctx.font = `600 58px ${SERIF}`;
  const titleLines = wrap(ctx, book.title, W - 160, 2);
  titleLines.forEach(l => { ctx.fillText(l, W / 2, y); y += 66; });
  ctx.fillStyle = theme.muted;
  ctx.font = `400 34px ${SANS}`;
  ctx.fillText(book.author, W / 2, y + 2);
  y += 58;

  // Stelle
  if (book.rating) {
    ctx.font = `44px ${SANS}`;
    const stars = '★'.repeat(book.rating) + '☆'.repeat(5 - book.rating);
    ctx.fillStyle = theme.accent;
    ctx.fillText(stars, W / 2, y + 10);
    y += 64;
  }

  // Citazione
  if (quote) {
    ctx.fillStyle = theme.fg;
    ctx.font = `italic 400 36px ${SERIF}`;
    const qLines = wrap(ctx, `“${quote}”`, W - 200, 3);
    y += 10;
    qLines.forEach(l => { ctx.fillText(l, W / 2, y); y += 48; });
  }

  // Statistiche
  const items: { value: string; label: string }[] = [];
  if (stats.pages > 0) items.push({ value: String(stats.pages), label: 'pagine' });
  if (stats.days != null) items.push({ value: String(stats.days), label: stats.days === 1 ? 'giorno' : 'giorni' });
  if (stats.minutes >= 60) items.push({ value: `${Math.round(stats.minutes / 60)} h`, label: 'di lettura' });
  else if (stats.minutes > 0) items.push({ value: `${stats.minutes}′`, label: 'di lettura' });
  if (stats.days && stats.pages) items.push({ value: String(Math.round(stats.pages / stats.days)), label: 'pag./giorno' });

  if (items.length > 0) {
    const boxW = 200, gap = 24;
    const total = items.length * boxW + (items.length - 1) * gap;
    let x = (W - total) / 2;
    const by = H - 250;
    items.forEach(it => {
      ctx.fillStyle = theme.chip;
      ctx.beginPath(); ctx.roundRect(x, by, boxW, 120, 24); ctx.fill();
      ctx.fillStyle = theme.fg;
      ctx.font = `700 46px ${SERIF}`;
      ctx.fillText(it.value, x + boxW / 2, by + 62);
      ctx.fillStyle = theme.muted;
      ctx.font = `500 24px ${SANS}`;
      ctx.fillText(it.label, x + boxW / 2, by + 96);
      x += boxW + gap;
    });
  }

  // Firma
  ctx.fillStyle = theme.muted;
  ctx.font = `italic 600 32px ${SERIF}`;
  ctx.fillText('LibroLog', W / 2, H - 60);
}

export default function FinishedBookCard({ book, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coverRef = useRef<HTMLImageElement | null>(null);
  const { getSessionsForBook } = useReadingSessions();
  const { quotesForBook } = useQuotes();
  const [theme, setTheme] = useState<Theme>(THEMES[0]);
  const [quoteIdx, setQuoteIdx] = useState(-1);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const quotes = quotesForBook(book.id).filter(q => q.text.length <= 280);
  const quote = quoteIdx >= 0 ? quotes[quoteIdx]?.text ?? null : null;

  const sessions = getSessionsForBook(book.id);
  const stats = useMemo<CardStats>(() => {
    const days = book.startDate && book.endDate
      ? Math.max(1, Math.round((Date.parse(book.endDate) - Date.parse(book.startDate)) / 86_400_000) + 1)
      : null;
    return {
      pages: book.pages || 0,
      days,
      minutes: sessions.reduce((s, x) => s + (x.minutes ?? 0), 0),
      readingDays: new Set(sessions.map(s => s.sessionDate)).size,
    };
  }, [book, sessions]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const paint = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) draw(ctx, book, stats, theme, coverRef.current, quote);
  }, [book, stats, theme, quote]);

  useEffect(() => {
    let alive = true;
    loadCover(book.cover).then(img => {
      if (!alive) return;
      coverRef.current = img;
      setReady(true);
    });
    return () => { alive = false; };
  }, [book.cover]);

  useEffect(() => { if (ready) paint(); }, [ready, paint]);

  async function act(share: boolean) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    try {
      const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
      if (!blob) return;
      const slug = book.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'libro';
      const file = new File([blob], `librolog-${slug}.png`, { type: 'image/png' });
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `Ho finito “${book.title}”` });
      } else {
        const a = document.createElement('a');
        a.download = file.name;
        a.href = URL.createObjectURL(blob);
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
    } catch { /* condivisione annullata */ } finally {
      setBusy(false);
    }
  }

  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="w-full max-w-sm flex flex-col gap-3 my-auto" onClick={e => e.stopPropagation()}>
        <p className="text-center text-white font-serif text-xl">Complimenti, libro finito! 🎉</p>
        <div className="relative w-full rounded-3xl overflow-hidden" style={{ aspectRatio: `${W} / ${H}`, backgroundColor: theme.bg }}>
          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-white/60 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          <canvas ref={canvasRef} width={W} height={H} className="w-full h-full" />
        </div>

        <div className="flex justify-center gap-2">
          {THEMES.map(t => (
            <button
              key={t.id}
              onClick={() => setTheme(t)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${theme.id === t.id ? 'bg-white text-[#162b1d] border-white' : 'text-white border-white/30'}`}
            >
              {t.label}
            </button>
          ))}
          {quotes.length > 0 && (
            <button
              onClick={() => setQuoteIdx(i => (i + 1 >= quotes.length ? -1 : i + 1))}
              className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 ${quote ? 'bg-white text-[#162b1d] border-white' : 'text-white border-white/30'}`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>format_quote</span>
              {quote ? `${quoteIdx + 1}/${quotes.length}` : 'Citazione'}
            </button>
          )}
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="py-3 px-5 rounded-full border border-white/20 text-white text-sm font-medium">Chiudi</button>
          {canShare && (
            <button onClick={() => act(true)} disabled={busy || !ready} className="flex-1 py-3 rounded-full bg-white text-[#162b1d] text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
              <span className="material-symbols-outlined text-sm">share</span>
              Condividi
            </button>
          )}
          <button onClick={() => act(false)} disabled={busy || !ready} className="flex-1 py-3 rounded-full bg-white text-[#162b1d] text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
            <span className="material-symbols-outlined text-sm">download</span>
            Scarica
          </button>
        </div>
      </div>
    </div>
  );
}
