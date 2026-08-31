-- ============================================================
-- Kolekcja koszulek — schemat początkowy
-- Wklej tę treść w Supabase Dashboard → SQL Editor → uruchom.
-- ============================================================

create table if not exists public.jerseys (
  id               text primary key,           -- np. KOSZ-229 (kolejny wolny numer)
  club             text not null,
  league           text,
  country          text,
  continent        text,
  season           text,
  type             text,
  manufacturer     text,
  player_number    text,
  size             text,
  condition        text,
  version_details  text,
  provenance       text,
  photo_folder     text,
  trivia           text,
  photo_front_url  text,
  photo_back_url   text,
  created_at       timestamptz not null default now()
);

-- Rząd bezpieczeństwa: każdy może CZYTAĆ kolekcję (strona jest publiczna
-- dla znajomych z linkiem), ale nikt nie może pisać bezpośrednio przez
-- klucz anon — jedyna droga zapisu to funkcja brzegowa "add-jersey",
-- która działa kluczem service_role (patrz supabase/functions/add-jersey)
-- i sama sprawdza PIN, zanim cokolwiek zapisze.
alter table public.jerseys enable row level security;

create policy "Kolekcja jest publicznie widoczna"
  on public.jerseys for select
  using (true);

-- Bucket na zdjęcia — publiczny odczyt, zapis tylko przez funkcję brzegową
-- (service_role omija RLS/policy storage, więc anon nie ma tu żadnego
-- INSERT policy — i to jest zamierzone).
insert into storage.buckets (id, name, public)
values ('jersey-photos', 'jersey-photos', true)
on conflict (id) do nothing;

create policy "Zdjęcia koszulek są publicznie widoczne"
  on storage.objects for select
  using (bucket_id = 'jersey-photos');
