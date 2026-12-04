'use client';

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { Shelf } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { generateId } from '@/lib/storage';

interface ShelvesContextValue {
  shelves: Shelf[];
  /** Mappa shelfId → bookId[] */
  membership: Record<string, string[]>;
  loading: boolean;
  /** true se le tabelle non esistono ancora (migrazione non applicata). */
  unavailable: boolean;
  createShelf: (name: string, emoji?: string) => Promise<Shelf | null>;
  renameShelf: (id: string, name: string, emoji?: string) => Promise<void>;
  deleteShelf: (id: string) => Promise<void>;
  toggleBook: (shelfId: string, bookId: string) => Promise<void>;
  shelvesForBook: (bookId: string) => Shelf[];
}

const ShelvesContext = createContext<ShelvesContextValue | null>(null);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromRow(row: any): Shelf {
  return { id: row.id, name: row.name, emoji: row.emoji ?? undefined, createdAt: row.created_at };
}

export function ShelvesProvider({ children }: { children: ReactNode }) {
  const [shelves, setShelves] = useState<Shelf[]>([]);
  const [membership, setMembership] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const supabase = createClient();

  const fetchAll = useCallback(async (uid: string) => {
    setLoading(true);
    const [{ data: s, error: e1 }, { data: bs, error: e2 }] = await Promise.all([
      supabase.from('shelves').select('*').eq('user_id', uid).order('created_at', { ascending: true }),
      supabase.from('book_shelves').select('book_id, shelf_id').eq('user_id', uid),
    ]);
    if (e1 || e2) {
      setUnavailable(true);
      setLoading(false);
      return;
    }
    setUnavailable(false);
    setShelves((s ?? []).map(fromRow));
    const m: Record<string, string[]> = {};
    (bs ?? []).forEach((r: { book_id: string; shelf_id: string }) => {
      (m[r.shelf_id] ??= []).push(r.book_id);
    });
    setMembership(m);
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user?.id ?? null);
      if (user) fetchAll(user.id);
      else setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user ?? null;
      setUserId(u?.id ?? null);
      if (u) fetchAll(u.id);
      else { setShelves([]); setMembership({}); setLoading(false); }
    });
    return () => subscription.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createShelf(name: string, emoji?: string) {
    const clean = name.trim().slice(0, 60);
    if (!userId || !clean) return null;
    const shelf: Shelf = { id: generateId(), name: clean, emoji: emoji?.trim() || undefined, createdAt: new Date().toISOString() };
    setShelves(prev => [...prev, shelf]);
    const { error } = await supabase.from('shelves').insert({
      id: shelf.id, user_id: userId, name: shelf.name, emoji: shelf.emoji ?? null, created_at: shelf.createdAt,
    });
    if (error) {
      setShelves(prev => prev.filter(s => s.id !== shelf.id));
      return null;
    }
    return shelf;
  }

  async function renameShelf(id: string, name: string, emoji?: string) {
    const clean = name.trim().slice(0, 60);
    if (!clean) return;
    setShelves(prev => prev.map(s => s.id === id ? { ...s, name: clean, emoji: emoji?.trim() || undefined } : s));
    await supabase.from('shelves').update({ name: clean, emoji: emoji?.trim() || null }).eq('id', id);
  }

  async function deleteShelf(id: string) {
    setShelves(prev => prev.filter(s => s.id !== id));
    setMembership(prev => { const n = { ...prev }; delete n[id]; return n; });
    await supabase.from('shelves').delete().eq('id', id);
  }

  async function toggleBook(shelfId: string, bookId: string) {
    if (!userId) return;
    const isIn = membership[shelfId]?.includes(bookId);
    setMembership(prev => ({
      ...prev,
      [shelfId]: isIn ? (prev[shelfId] ?? []).filter(b => b !== bookId) : [...(prev[shelfId] ?? []), bookId],
    }));
    if (isIn) {
      await supabase.from('book_shelves').delete().eq('shelf_id', shelfId).eq('book_id', bookId);
    } else {
      await supabase.from('book_shelves').insert({ user_id: userId, shelf_id: shelfId, book_id: bookId });
    }
  }

  function shelvesForBook(bookId: string) {
    return shelves.filter(s => membership[s.id]?.includes(bookId));
  }

  return (
    <ShelvesContext.Provider value={{ shelves, membership, loading, unavailable, createShelf, renameShelf, deleteShelf, toggleBook, shelvesForBook }}>
      {children}
    </ShelvesContext.Provider>
  );
}

export function useShelves() {
  const ctx = useContext(ShelvesContext);
  if (!ctx) throw new Error('useShelves must be used within ShelvesProvider');
  return ctx;
}
