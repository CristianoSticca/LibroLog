-- LibroLog: scaffali personali e citazioni
-- Da eseguire una volta nel SQL editor di Supabase (o con `supabase db push`).
-- Gli id sono text perché l'app li genera lato client (generateId).

-- ── Scaffali ──────────────────────────────────────────────────
create table if not exists public.shelves (
  id          text primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 60),
  emoji       text check (emoji is null or char_length(emoji) <= 8),
  created_at  timestamptz not null default now()
);

create table if not exists public.book_shelves (
  user_id     uuid not null references auth.users (id) on delete cascade,
  book_id     text not null references public.books (id) on delete cascade,
  shelf_id    text not null references public.shelves (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (book_id, shelf_id)
);

create index if not exists shelves_user_idx on public.shelves (user_id);
create index if not exists book_shelves_user_idx on public.book_shelves (user_id);
create index if not exists book_shelves_shelf_idx on public.book_shelves (shelf_id);

alter table public.shelves enable row level security;
alter table public.book_shelves enable row level security;

drop policy if exists "shelves: owner" on public.shelves;
create policy "shelves: owner" on public.shelves
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "book_shelves: owner" on public.book_shelves;
create policy "book_shelves: owner" on public.book_shelves
  for all using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.books b where b.id = book_id and b.user_id = auth.uid())
    and exists (select 1 from public.shelves s where s.id = shelf_id and s.user_id = auth.uid())
  );

-- ── Citazioni ─────────────────────────────────────────────────
create table if not exists public.quotes (
  id           text primary key,
  user_id      uuid not null references auth.users (id) on delete cascade,
  book_id      text not null references public.books (id) on delete cascade,
  text         text not null check (char_length(text) between 1 and 4000),
  page_number  integer check (page_number is null or page_number >= 0),
  photo_id     text,  -- foto di origine (book_photos.id), facoltativa
  created_at   timestamptz not null default now()
);

create index if not exists quotes_user_book_idx on public.quotes (user_id, book_id);

alter table public.quotes enable row level security;

drop policy if exists "quotes: owner" on public.quotes;
create policy "quotes: owner" on public.quotes
  for all using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.books b where b.id = book_id and b.user_id = auth.uid())
  );
