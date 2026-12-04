'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Quote } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { generateId } from '@/lib/storage';

interface AddQuoteData {
  bookId: string;
  text: string;
  pageNumber?: number;
  photoId?: string;
}

interface QuotesContextValue {
  quotes: Quote[];
  loading: boolean;
  unavailable: boolean;
  addQuote: (data: AddQuoteData) => Promise<boolean>;
  updateQuote: (id: string, changes: Pick<Quote, 'text' | 'pageNumber'>) => Promise<void>;
  deleteQuote: (id: string) => Promise<void>;
  quotesForBook: (bookId: string) => Quote[];
}

const QuotesContext = createContext<QuotesContextValue | null>(null);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromRow(row: any): Quote {
  return {
    id: row.id,
    bookId: row.book_id,
    text: row.text,
    pageNumber: row.page_number ?? undefined,
    photoId: row.photo_id ?? undefined,
    createdAt: row.created_at,
  };
}

export function QuotesProvider({ children }: { children: ReactNode }) {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const supabase = createClient();

  async function fetchQuotes(uid: string) {
    setLoading(true);
    const { data, error } = await supabase
      .from('quotes')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false });
    setUnavailable(!!error);
    setQuotes((data ?? []).map(fromRow));
    setLoading(false);
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user?.id ?? null);
      if (user) fetchQuotes(user.id);
      else setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user ?? null;
      setUserId(u?.id ?? null);
      if (u) fetchQuotes(u.id);
      else { setQuotes([]); setLoading(false); }
    });
    return () => subscription.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addQuote(data: AddQuoteData) {
    const text = data.text.trim().slice(0, 4000);
    if (!userId || !text) return false;
    const quote: Quote = {
      id: generateId(),
      bookId: data.bookId,
      text,
      pageNumber: data.pageNumber,
      photoId: data.photoId,
      createdAt: new Date().toISOString(),
    };
    setQuotes(prev => [quote, ...prev]);
    const { error } = await supabase.from('quotes').insert({
      id: quote.id,
      user_id: userId,
      book_id: quote.bookId,
      text: quote.text,
      page_number: quote.pageNumber ?? null,
      photo_id: quote.photoId ?? null,
      created_at: quote.createdAt,
    });
    if (error) {
      setQuotes(prev => prev.filter(q => q.id !== quote.id));
      return false;
    }
    return true;
  }

  async function updateQuote(id: string, changes: Pick<Quote, 'text' | 'pageNumber'>) {
    const text = changes.text.trim().slice(0, 4000);
    if (!text) return;
    setQuotes(prev => prev.map(q => q.id === id ? { ...q, text, pageNumber: changes.pageNumber } : q));
    await supabase.from('quotes').update({ text, page_number: changes.pageNumber ?? null }).eq('id', id);
  }

  async function deleteQuote(id: string) {
    setQuotes(prev => prev.filter(q => q.id !== id));
    await supabase.from('quotes').delete().eq('id', id);
  }

  function quotesForBook(bookId: string) {
    return quotes.filter(q => q.bookId === bookId);
  }

  return (
    <QuotesContext.Provider value={{ quotes, loading, unavailable, addQuote, updateQuote, deleteQuote, quotesForBook }}>
      {children}
    </QuotesContext.Provider>
  );
}

export function useQuotes() {
  const ctx = useContext(QuotesContext);
  if (!ctx) throw new Error('useQuotes must be used within QuotesProvider');
  return ctx;
}
