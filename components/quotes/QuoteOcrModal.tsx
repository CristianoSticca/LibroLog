'use client';

import { useEffect, useState } from 'react';
import { useQuotes } from '@/context/QuotesContext';
import { joinLines, recognizePage } from '@/lib/ocr';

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
 * Estrai una citazione: OCR della pagina, scegli le righe, correggi il testo e salva.
 * Con `source = null` si apre direttamente in modalità "scrivi a mano".
 */
export default function QuoteOcrModal({ bookId, source, onClose }: Props) {
  const { addQuote } = useQuotes();
  const [status, setStatus] = useState(source ? 'Avvio' : '');
  const [progress, setProgress] = useState(0);
  const [lines, setLines] = useState<string[]>([]);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [text, setText] = useState('');
  const [page, setPage] = useState(source?.pageNumber ? String(source.pageNumber) : '');
  const [error, setError] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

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
        objectUrl = URL.createObjectURL(blob);
        if (!cancelled) setPreview(objectUrl);
        const res = await recognizePage(blob, (s, p) => { if (!cancelled) { setStatus(s); setProgress(p); } });
        if (cancelled) return;
        setLines(res.lines);
        setConfidence(res.confidence);
        setStatus('');
        if (res.lines.length === 0) setError('Non ho trovato testo leggibile. Prova con una foto più nitida e dritta, oppure scrivi la citazione a mano.');
      } catch {
        if (!cancelled) {
          setStatus('');
          setError('Non sono riuscito a leggere la pagina. Al primo uso serve la connessione per scaricare il modello di lingua: riprova, oppure scrivi la citazione a mano.');
        }
      }
    })();
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [source]);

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

  const working = !!status;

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

          {error && <p className="text-sm text-[#93000a] bg-[#ffdad6] rounded-xl px-4 py-3 mb-4">{error}</p>}

          {lines.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-[#74777d] mb-2">
                Tocca le righe che vuoi tenere, nell&apos;ordine della pagina.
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

          {!working && (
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
            disabled={working || saving || !text.trim()}
            className="w-full py-3 rounded-full bg-[#162b1d] text-white dark:bg-[#b4cdb8] dark:text-[#121210] font-semibold disabled:opacity-40"
          >
            {saving ? 'Salvo…' : 'Salva citazione'}
          </button>
        </div>
      </div>
    </div>
  );
}
