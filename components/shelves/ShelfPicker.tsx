'use client';

import { useState } from 'react';
import { useShelves } from '@/context/ShelvesContext';

interface Props {
  bookId: string;
}

/** Scaffali del libro: tocca per aggiungere/togliere, o creane uno nuovo. */
export default function ShelfPicker({ bookId }: Props) {
  const { shelves, membership, unavailable, toggleBook, createShelf } = useShelves();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');

  if (unavailable) return null;

  async function handleCreate() {
    const shelf = await createShelf(name);
    if (shelf) await toggleBook(shelf.id, bookId);
    setName('');
    setAdding(false);
  }

  return (
    <div className="bg-[#f6f3ee] dark:bg-[#1c1c19] rounded-2xl p-5 mb-4">
      <h3 className="text-xs uppercase tracking-widest text-[#4e6073] mb-1">Scaffali</h3>
      <p className="text-[11px] text-[#74777d] mb-3">Raccolte tue, indipendenti dallo stato. Un libro può stare su più scaffali.</p>
      <div className="flex flex-wrap gap-2">
        {shelves.map(s => {
          const active = membership[s.id]?.includes(bookId);
          return (
            <button
              key={s.id}
              onClick={() => toggleBook(s.id, bookId)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1 ${
                active
                  ? 'bg-[#162b1d] text-white dark:bg-[#b4cdb8] dark:text-[#121210]'
                  : 'bg-[#ebe8e3] dark:bg-[#2c2c28] text-[#43474c] dark:text-[#9e9e9b]'
              }`}
            >
              {s.emoji && <span>{s.emoji}</span>}
              {s.name}
              {active && <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>check</span>}
            </button>
          );
        })}
        {adding ? (
          <form
            onSubmit={e => { e.preventDefault(); handleCreate(); }}
            className="flex items-center gap-1"
          >
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              maxLength={60}
              placeholder="Es. Preferiti"
              className="w-32 px-3 py-1.5 bg-[#ebe8e3] dark:bg-[#2c2c28] rounded-full text-xs outline-none focus:ring-2 focus:ring-[#162b1d]/20"
            />
            <button type="submit" disabled={!name.trim()} className="w-7 h-7 rounded-full bg-[#162b1d] text-white flex items-center justify-center disabled:opacity-40">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>check</span>
            </button>
            <button type="button" onClick={() => { setAdding(false); setName(''); }} className="w-7 h-7 rounded-full flex items-center justify-center text-[#74777d]">
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
            </button>
          </form>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold border border-dashed border-[#b4cdb8] text-[#162b1d] dark:text-[#b4cdb8] flex items-center gap-1"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>add</span>
            Nuovo scaffale
          </button>
        )}
      </div>
    </div>
  );
}
