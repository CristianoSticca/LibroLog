'use client';

import { useEffect, useState } from 'react';
import { useShelves } from '@/context/ShelvesContext';

interface Props {
  onClose: () => void;
}

const SUGGESTIONS = ['⭐ Preferiti', '🎁 Da regalare', '🏖️ Letture estive', '💼 Lavoro', '🔁 Da rileggere'];

function splitEmoji(label: string): { emoji?: string; name: string } {
  const m = label.match(/^(\p{Extended_Pictographic}️?)\s+(.*)$/u);
  return m ? { emoji: m[1], name: m[2] } : { name: label };
}

/** Crea, rinomina ed elimina gli scaffali. */
export default function ShelfManager({ onClose }: Props) {
  const { shelves, membership, createShelf, renameShelf, deleteShelf } = useShelves();
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmoji, setEditEmoji] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const existing = new Set(shelves.map(s => s.name.toLowerCase()));
  const suggestions = SUGGESTIONS.map(splitEmoji).filter(s => !existing.has(s.name.toLowerCase()));

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end md:items-center justify-center" onClick={onClose}>
      <div
        className="w-full md:max-w-md bg-[#fcf9f4] dark:bg-[#121210] rounded-t-3xl md:rounded-3xl max-h-[85vh] overflow-y-auto pb-[env(safe-area-inset-bottom)]"
        onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#fcf9f4] dark:bg-[#121210] px-6 pt-5 pb-3 flex items-center justify-between">
          <h2 className="font-serif text-2xl text-[#162b1d] dark:text-[#b4cdb8]">I tuoi scaffali</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#f0ede8] dark:hover:bg-[#2c2c28]">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="px-6 pb-6">
          <p className="text-sm text-[#74777d] mb-4">
            Gli scaffali sono raccolte personali, come &ldquo;Preferiti&rdquo; o &ldquo;Da regalare&rdquo;. Aggiungi un libro a uno scaffale dalla sua scheda, poi filtra la libreria per scaffale.
          </p>

          <form
            onSubmit={async e => { e.preventDefault(); if (await createShelf(newName, newEmoji)) { setNewName(''); setNewEmoji(''); } }}
            className="flex gap-2 mb-3"
          >
            <input
              value={newEmoji}
              onChange={e => setNewEmoji(e.target.value)}
              maxLength={4}
              placeholder="📚"
              aria-label="Emoji"
              className="w-12 px-2 py-2.5 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-xl text-center outline-none"
            />
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              maxLength={60}
              placeholder="Nome nuovo scaffale"
              className="flex-1 px-4 py-2.5 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#162b1d]/20"
            />
            <button type="submit" disabled={!newName.trim()} className="px-4 rounded-xl bg-[#162b1d] text-white text-sm font-semibold disabled:opacity-40">
              Crea
            </button>
          </form>

          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {suggestions.map(s => (
                <button
                  key={s.name}
                  onClick={() => createShelf(s.name, s.emoji)}
                  className="px-3 py-1 rounded-full text-xs border border-dashed border-[#b4cdb8] text-[#43474c] dark:text-[#9e9e9b]"
                >
                  + {s.emoji} {s.name}
                </button>
              ))}
            </div>
          )}

          {shelves.length === 0 ? (
            <p className="text-sm text-[#74777d] text-center py-6">Nessuno scaffale ancora.</p>
          ) : (
            <ul className="space-y-2">
              {shelves.map(s => (
                <li key={s.id} className="bg-[#f6f3ee] dark:bg-[#1c1c19] rounded-xl px-4 py-3">
                  {editing === s.id ? (
                    <form
                      onSubmit={async e => { e.preventDefault(); await renameShelf(s.id, editName, editEmoji); setEditing(null); }}
                      className="flex gap-2"
                    >
                      <input value={editEmoji} onChange={e => setEditEmoji(e.target.value)} maxLength={4} className="w-10 px-1 py-1.5 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-lg text-center outline-none" />
                      <input autoFocus value={editName} onChange={e => setEditName(e.target.value)} maxLength={60} className="flex-1 px-3 py-1.5 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-lg text-sm outline-none" />
                      <button type="submit" className="text-sm font-semibold text-[#162b1d] dark:text-[#b4cdb8]">OK</button>
                    </form>
                  ) : confirmDelete === s.id ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-[#93000a]">Eliminare &ldquo;{s.name}&rdquo;? I libri restano in libreria.</span>
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => { deleteShelf(s.id); setConfirmDelete(null); }} className="text-xs font-semibold text-[#ba1a1a]">Elimina</button>
                        <button onClick={() => setConfirmDelete(null)} className="text-xs text-[#74777d]">Annulla</button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1c1c19] dark:text-[#e5e2dd]">
                        {s.emoji && <span className="mr-1">{s.emoji}</span>}{s.name}
                        <span className="ml-2 text-xs font-normal text-[#74777d]">{membership[s.id]?.length ?? 0} libri</span>
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => { setEditing(s.id); setEditName(s.name); setEditEmoji(s.emoji ?? ''); }}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#74777d] hover:bg-[#ebe8e3] dark:hover:bg-[#2c2c28]"
                          aria-label="Rinomina"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>edit</span>
                        </button>
                        <button
                          onClick={() => setConfirmDelete(s.id)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#74777d] hover:text-[#ba1a1a] hover:bg-[#ebe8e3] dark:hover:bg-[#2c2c28]"
                          aria-label="Elimina"
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
