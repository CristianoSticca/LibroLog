'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuotes } from '@/context/QuotesContext';
import { CropRect, joinLines, prepareImage, recognizePage } from '@/lib/ocr';

export interface OcrSource {
  /** File appena scattato/scelto, oppure URL di un appunto fotografico già salvato. */
  file?: Blob;
  url?: string;
  photoId?: string;
  pageNumber?: number;
}

interface Props {
  bookId: string;
  source: OcrSource | null;
  onClose: () => void;
}

/**
 * Estrai una citazione: riquadra il passaggio sulla foto, OCR, scegli le righe,
 * correggi il testo e salva.
 * Con `source = null` si apre direttamente in modalità "scrivi a mano".
 */
export default function QuoteOcrModal({ bookId, source, onClose }: Props) {
  const { addQuote } = useQuotes();
  const [phase, setPhase] = useState<'loading' | 'crop' | 'reading' | 'edit'>(source ? 'loading' : 'edit');
  const [status, setStatus] = useState(source ? 'Apro la foto' : '');
  const [progress, setProgress] = useState(0);
  const [lines, setLines] = useState<string[]>([]);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [text, setText] = useState('');
  const [page, setPage] = useState(source?.pageNumber ? String(source.pageNumber) : '');
  const [error, setError] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [rect, setRect] = useState<CropRect | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Carica la foto e passa al riquadro
  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    let objectUrl: string | null = null;
    (async () => {
      try {
        const blob: Blob = source.file ?? await fetch(source.url!).then(r => {
          if (!r.ok) throw new Error('download');
          return r.blob();
        });
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPreview(objectUrl);
        setPhase('crop');
      } catch {
        if (!cancelled) {
          setError('Non riesco ad aprire la foto. Riprova, oppure scrivi la citazione a mano.');
          setPhase('edit');
        }
      }
    })();
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [source]);

  function pointerPos(e: React.PointerEvent) {
    const box = imgRef.current!.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)),
      y: Math.min(1, Math.max(0, (e.clientY - box.top) / box.height)),
    };
  }

  function onPointerDown(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const p = pointerPos(e);
    dragStart.current = p;
    setRect({ x: p.x, y: p.y, w: 0, h: 0 });
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragStart.current) return;
    const a = dragStart.current, b = pointerPos(e);
    setRect({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) });
  }

  function onPointerUp() {
    dragStart.current = null;
    setRect(r => (r && r.w > 0.03 && r.h > 0.02 ? r : null));
  }

  async function read(useRect: boolean) {
    const img = imgRef.current;
    if (!img) return;
    setError('');
    setLines([]);
    setPicked(new Set());
    setPhase('reading');
    setStatus('Preparo la foto');
    setProgress(0);
    try {
      const canvas = prepareImage(img, useRect && rect ? rect : undefined);
      const res = await recognizePage(canvas, (st, pr) => { setStatus(st); setProgress(pr); }, useRect && !!rect);
      setLines(res.lines);
      setConfidence(res.confidence);
      // Con un riquadro di solito si vuole tutto: preselezioniamo le righe
      if (useRect && rect) {
        setPicked(new Set(res.lines.map((_, i) => i)));
        setText(joinLines(res.lines));
      }
      if (res.lines.length === 0) setError('Non ho trovato testo leggibile. Prova a riquadrare solo il passaggio, con la foto più nitida e dritta.');
    } catch {
      setError('Non sono riuscito a leggere la pagina. Al primo uso serve la connessione per scaricare il modello di lingua: riprova, oppure scrivi la citazione a mano.');
    }
    setStatus('');
    setPhase('edit');
  }

  function toggleLine(i: number) {
    const next = new Set(picked);
    if (next.has(i)) next.delete(i); else next.add(i);
    setPicked(next);
    setText(joinLines([...next].sort((a, b) => a - b).map(j => lines[j])));
  }

  async function handleSave() {
    setSaving(true);
    const n = parseInt(page);
    const ok = await addQuote({
      bookId,
      text,
      pageNumber: !isNaN(n) && n >= 0 ? n : undefined,
      photoId: source?.photoId,
    });
    setSaving(false);
    if (ok) onClose();
    else setError('Salvataggio non riuscito. Riprova tra poco.');
  }

  const working = phase === 'loading' || phase === 'reading';

  return (
    <div className="fixed inset-0 z-[110] bg-black/60 flex items-end md:items-center justify-center" onClick={onClose}>
      <div
        className="w-full md:max-w-lg bg-[#fcf9f4] dark:bg-[#121210] rounded-t-3xl md:rounded-3xl max-h-[92vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-6 pt-5 pb-3 flex items-center justify-between">
          <h2 className="font-serif text-2xl text-[#162b1d] dark:text-[#b4cdb8]">Nuova citazione</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#f0ede8] dark:hover:bg-[#2c2c28]">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="px-6 overflow-y-auto flex-1 min-h-0">
          {phase === 'crop' && preview && (
            <div className="mb-4">
              <p className="text-xs text-[#74777d] mb-2">
                Trascina un riquadro sul passaggio che ti interessa: leggo solo quello, ed è molto più preciso.
              </p>
              <div className="flex justify-center bg-black/5 dark:bg-white/5 rounded-xl overflow-hidden">
                <div
                  className="relative touch-none select-none"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img ref={imgRef} src={preview} alt="Pagina fotografata" draggable={false} className="block max-h-[52vh] w-auto max-w-full" />
                  {rect && (
                    <div
                      className="absolute border-2 border-[#facc15] bg-[#facc15]/20 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)] pointer-events-none"
                      style={{ left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%` }}
                    />
                  )}
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => read(false)} className="flex-1 py-2.5 rounded-full border border-[#b4cdb8] text-[#162b1d] dark:text-[#b4cdb8] text-sm font-semibold">
                  Tutta la pagina
                </button>
                <button onClick={() => read(true)} disabled={!rect} className="flex-1 py-2.5 rounded-full bg-[#162b1d] text-white dark:bg-[#b4cdb8] dark:text-[#121210] text-sm font-semibold disabled:opacity-40">
                  Leggi il riquadro
                </button>
              </div>
            </div>
          )}

          {working && (
            <div className="flex items-center gap-4 py-6">
              {preview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="w-16 h-20 object-cover rounded-lg opacity-70" />
              )}
              <div className="flex-1">
                <p className="text-sm text-[#43474c] dark:text-[#9e9e9b] mb-2">{status}…</p>
                <div className="h-1.5 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-full overflow-hidden">
                  <div className="h-full bg-[#162b1d] dark:bg-[#b4cdb8] transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <p className="text-[10px] text-[#74777d] mt-2">La foto viene letta sul tuo dispositivo e non viene inviata a nessun servizio.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="text-sm text-[#93000a] bg-[#ffdad6] rounded-xl px-4 py-3 mb-4">
              {error}
              {preview && phase === 'edit' && lines.length === 0 && (
                <button onClick={() => setPhase('crop')} className="block mt-2 font-semibold underline">Riprova con un riquadro</button>
              )}
            </div>
          )}

          {lines.length > 0 && (
            <div className="mb-4">
              {preview && (
                <button onClick={() => setPhase('crop')} className="text-xs font-semibold text-[#162b1d] dark:text-[#b4cdb8] mb-2 flex items-center gap-1">
                  <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>crop</span>
                  Cambia riquadro
                </button>
              )}
              <p className="text-xs text-[#74777d] mb-2">
                Tocca le righe da tenere o togliere, nell&apos;ordine della pagina.
                {confidence !== null && confidence < 60 && ' Il testo è poco nitido: controlla bene prima di salvare.'}
              </p>
              <div className="space-y-1 max-h-[38vh] overflow-y-auto pr-1">
                {lines.map((l, i) => (
                  <button
                    key={i}
                    onClick={() => toggleLine(i)}
                    className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition-colors ${
                      picked.has(i)
                        ? 'bg-[#fef08a] text-[#1c1c19] dark:bg-[#5c5420] dark:text-[#fef9c3]'
                        : 'bg-[#f6f3ee] dark:bg-[#1c1c19] text-[#43474c] dark:text-[#9e9e9b]'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'edit' && (
            <>
              <label className="text-xs uppercase tracking-widest text-[#4e6073] block mb-2">Citazione</label>
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                rows={5}
                maxLength={4000}
                placeholder={lines.length > 0 ? 'Le righe scelte compaiono qui: puoi correggerle.' : 'Scrivi la citazione…'}
                className="w-full px-4 py-3 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-xl text-sm font-serif italic outline-none focus:ring-2 focus:ring-[#162b1d]/20 resize-none"
              />
              <div className="flex items-center gap-2 mt-3 mb-4">
                <span className="text-xs text-[#74777d]">Pagina</span>
                <input
                  type="number"
                  min={0}
                  value={page}
                  onChange={e => setPage(e.target.value)}
                  className="w-20 px-2 py-1 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-lg text-xs text-center outline-none"
                />
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-[#e5e2dd] dark:border-[#2c2c28]">
          <button
            onClick={handleSave}
            disabled={phase !== 'edit' || saving || !text.trim()}
            className="w-full py-3 rounded-full bg-[#162b1d] text-white dark:bg-[#b4cdb8] dark:text-[#121210] font-semibold disabled:opacity-40"
          >
            {saving ? 'Salvo…' : 'Salva citazione'}
          </button>
        </div>
      </div>
    </div>
  );
}
