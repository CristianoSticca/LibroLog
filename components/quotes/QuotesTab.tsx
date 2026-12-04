'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuotes } from '@/context/QuotesContext';
import { useBookPhotos } from '@/context/BookPhotosContext';
import { Quote } from '@/lib/types';
import QuoteOcrModal, { OcrSource } from './QuoteOcrModal';

interface Props {
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
}

export default function QuotesTab({ bookId, bookTitle, bookAuthor }: Props) {
  const { quotesForBook, deleteQuote, updateQuote, unavailable } = useQuotes();
  const { loadPhotos, getPhotosForBook } = useBookPhotos();
  const [modal, setModal] = useState<{ source: OcrSource | null } | null>(null);
  const [pickingPhoto, setPickingPhoto] = useState(false);
  const [editing, setEditing] = useState<Quote | null>(null);
  const [editText, setEditText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadPhotos(bookId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId]);

  const quotes = quotesForBook(bookId);
  const photos = getPhotosForBook(bookId);

  if (unavailable) {
    return (
      <div className="px-6 pt-8 text-center text-sm text-[#74777d]">
        Le citazioni non sono ancora attive: manca la tabella sul database.
      </div>
    );
  }

  function onCamera(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) setModal({ source: { file } });
  }

  async function share(q: Quote) {
    const body = `“${q.text}”\n— ${bookAuthor}, ${bookTitle}${q.pageNumber ? `, p. ${q.pageNumber}` : ''}`;
    try {
      if (navigator.share) await navigator.share({ text: body });
      else {
        await navigator.clipboard.writeText(body);
        setCopied(q.id);
        setTimeout(() => setCopied(null), 1500);
      }
    } catch { /* condivisione annullata */ }
  }

  return (
    <div className="px-6 pt-4 pb-32">
      <div className="grid grid-cols-3 gap-2 mb-2">
        <ActionButton icon="document_scanner" label="Fotografa pagina" onClick={() => cameraRef.current?.click()} />
        <ActionButton icon="photo_library" label="Da un appunto" onClick={() => setPickingPhoto(v => !v)} disabled={photos.length === 0} />
        <ActionButton icon="edit_note" label="Scrivi a mano" onClick={() => setModal({ source: null })} />
      </div>
      <p className="text-[11px] text-[#74777d] mb-5">
        Fotografa la pagina: l&apos;app legge il testo, tu tocchi le righe da tenere e correggi. La foto scattata qui non viene salvata.
      </p>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onCamera} />

      {pickingPhoto && photos.length > 0 && (
        <div className="mb-5">
          <p className="text-xs text-[#74777d] mb-2">Scegli l&apos;appunto da cui estrarre la citazione</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {photos.map(p => (
              <button
                key={p.id}
                onClick={() => { setPickingPhoto(false); setModal({ source: { url: p.storageUrl, photoId: p.id, pageNumber: p.pageNumber } }); }}
                className="w-20 flex-shrink-0 aspect-[3/4] rounded-xl overflow-hidden bg-[#f0ede8]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.storageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      )}

      {quotes.length === 0 ? (
        <div className="flex flex-col items-center py-14 text-center">
          <span className="material-symbols-outlined text-5xl text-[#c4c6cd] dark:text-[#4a4a47] mb-3">format_quote</span>
          <p className="text-[#74777d] text-sm">Nessuna citazione salvata.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {quotes.map(q => (
            <li key={q.id} className="bg-[#f6f3ee] dark:bg-[#1c1c19] rounded-2xl p-5">
              {editing?.id === q.id ? (
                <>
                  <textarea
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-xl text-sm font-serif italic outline-none resize-none"
                  />
                  <div className="flex justify-end gap-3 mt-2">
                    <button onClick={() => setEditing(null)} className="text-xs text-[#74777d]">Annulla</button>
                    <button
                      onClick={async () => { await updateQuote(q.id, { text: editText, pageNumber: q.pageNumber }); setEditing(null); }}
                      className="text-xs font-semibold text-[#162b1d] dark:text-[#b4cdb8]"
                    >
                      Salva
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="font-serif italic text-[#1c1c19] dark:text-[#e5e2dd] leading-relaxed whitespace-pre-line">&ldquo;{q.text}&rdquo;</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-[11px] text-[#74777d]">
                      {q.pageNumber ? `p. ${q.pageNumber}` : ''}
                      {q.photoId && <span className="material-symbols-outlined align-middle ml-1" style={{ fontSize: '13px' }}>photo_camera</span>}
                    </span>
                    {confirmDelete === q.id ? (
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-[#74777d]">Eliminare?</span>
                        <button onClick={() => { deleteQuote(q.id); setConfirmDelete(null); }} className="text-xs font-semibold text-[#ba1a1a]">Sì</button>
                        <button onClick={() => setConfirmDelete(null)} className="text-xs text-[#74777d]">No</button>
                      </div>
                    ) : (
                      <div className="flex gap-1">
                        <IconBtn icon={copied === q.id ? 'check' : 'ios_share'} label="Condividi" onClick={() => share(q)} />
                        <IconBtn icon="edit" label="Modifica" onClick={() => { setEditing(q); setEditText(q.text); }} />
                        <IconBtn icon="delete" label="Elimina" onClick={() => setConfirmDelete(q.id)} />
                      </div>
                    )}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {modal && <QuoteOcrModal bookId={bookId} source={modal.source} onClose={() => setModal(null)} />}
    </div>
  );
}

function ActionButton({ icon, label, onClick, disabled }: { icon: string; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center justify-center gap-1 py-3 rounded-2xl border-2 border-dashed border-[#b4cdb8] dark:border-[#2e3d30] text-[#162b1d] dark:text-[#b4cdb8] text-xs font-semibold disabled:opacity-40"
    >
      <span className="material-symbols-outlined text-xl">{icon}</span>
      {label}
    </button>
  );
}

function IconBtn({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="w-8 h-8 rounded-full flex items-center justify-center text-[#74777d] hover:bg-[#ebe8e3] dark:hover:bg-[#2c2c28]">
      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{icon}</span>
    </button>
  );
}
