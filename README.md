# Kolekcja Koszulek

Aplikacja do przeglądania kolekcji koszulek piłkarskich — działa na komputerze
i telefonie, dane (228 pozycji z Twojego arkusza) są już w środku jako dane
startowe, a po podłączeniu Supabase możesz też dodawać nowe sztuki
bezpośrednio przez stronę (chronione PIN-em).

Stack: **React + Vite** (frontend) · **Supabase** (baza danych + zdjęcia) ·
**GitHub + Vercel** (repo i hosting).

---

## 0. Co już działa bez żadnej konfiguracji

```
npm install
npm run dev
```

Aplikacja od razu pokaże 228 koszulek z pliku `src/data/seed-jerseys.json`
(dane z Twojego arkusza), ale **bez zdjęć** — te trzeba wgrać przez
Supabase (patrz niżej), bo są za duże, żeby trzymać je w repozytorium kodu.
Przycisk „Dodaj koszulkę” pokaże komunikat, że baza nie jest podłączona,
dopóki nie zrobisz kroków 1–3.

---

## 1. Załóż projekt w Supabase (baza danych + zdjęcia)

1. Wejdź na [supabase.com](https://supabase.com) → **New project** (plan Free
   w zupełności wystarczy).
2. Poczekaj aż projekt się utworzy, potem **Project Settings → API** —
   będą Ci potrzebne trzy wartości:
   - `Project URL` → to jest `VITE_SUPABASE_URL` / `SUPABASE_URL`
   - `anon public` key → to jest `VITE_SUPABASE_ANON_KEY`
   - `service_role` key → to jest `SUPABASE_SERVICE_ROLE_KEY` (⚠️ **sekret,
     nigdy nie wrzucaj go do repo ani do frontendu** — tylko do seedowania
     lokalnie i do funkcji brzegowej)
3. **SQL Editor** → wklej całą zawartość pliku
   `supabase/migrations/0001_init.sql` → **Run**. To tworzy tabelę `jerseys`
   i bucket na zdjęcia `jersey-photos`.

---

## 2. Wgraj swoją kolekcję (jednorazowo)

Zdjęcia w Twoim folderze Drive są w pełnej rozdzielczości (parę MB każde) —
skrypt sam je skompresuje przed wysyłką.

1. W Google Drive: folder **„Koszulki piłkarskie - zdjęcia”** → prawy klik →
   **Pobierz** (Drive spakuje go do .zip) → rozpakuj lokalnie, np. do
   `~/Downloads/photos`.
2. W katalogu projektu:
   ```
   cp .env.example .env.seed
   ```
   i uzupełnij w `.env.seed` swoje `SUPABASE_URL` oraz
   `SUPABASE_SERVICE_ROLE_KEY` (z kroku 1).
3. ```
   npm install
   node --env-file=.env.seed scripts/seed.mjs ~/Downloads/photos
   ```
   Zobaczysz licznik postępu. Na końcu skrypt wypisze, jeśli jakiejś
   koszulce brakowało zdjęcia (np. literówka w nazwie folderu w arkuszu) —
   to nic nie psuje, po prostu ta pozycja zostanie bez zdjęcia i można ją
   uzupełnić później przez formularz na stronie.

Skrypt można uruchomić ponownie bez obaw — nadpisze te same 228 pozycji,
nie zduplikuje ich.

---

## 3. Funkcja do dodawania nowych koszulek (PIN)

To jedyna droga zapisu do bazy z poziomu strony — dzięki temu PIN nigdy nie
trafia do kodu frontendu, sprawdza go dopiero serwer Supabase.

1. Zainstaluj Supabase CLI (jednorazowo): `npm install -g supabase`
2. W katalogu projektu:
   ```
   supabase login
   supabase link --project-ref twoj-project-ref   # ref znajdziesz w URL projektu
   supabase functions deploy add-jersey
   supabase secrets set ADD_JERSEY_PIN=twoj-pin-tutaj
   ```
   Wybierz PIN jaki chcesz (cyfry, hasło — cokolwiek). To jedyne miejsce,
   gdzie go ustawiasz — nie trzeba go nigdzie wpisywać w kodzie.

Od teraz przycisk **„Dodaj koszulkę”** na stronie faktycznie zapisuje do
bazy, o ile ktoś poda właściwy PIN.

---

## 4. GitHub

```
git init
git add .
git commit -m "Kolekcja koszulek — pierwsza wersja"
```

Utwórz puste repo na [github.com/new](https://github.com/new) (bez README,
bez .gitignore — już je masz), potem:

```
git remote add origin https://github.com/TWOJ-LOGIN/NAZWA-REPO.git
git branch -M main
git push -u origin main
```

---

## 5. Wystawienie strony (Vercel)

1. [vercel.com](https://vercel.com) → **Add New → Project** → wybierz
   repozytorium z GitHuba (Framework: Vite zostanie wykryty automatycznie).
2. W **Environment Variables** dodaj:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   (te same co w kroku 1 — **anon**, nie service_role)
3. **Deploy**. Po chwili dostajesz link typu `nazwa.vercel.app` — to jest
   adres, który możesz wysłać kolegom. Każdy kolejny `git push` do `main`
   automatycznie aktualizuje stronę.

---

## Jak to jest zbudowane

```
src/
  data/seed-jerseys.json   dane startowe (228 pozycji z arkusza) — używane
                            zanim podłączysz Supabase, i jako materiał
                            wejściowy dla scripts/seed.mjs
  components/               UI: siatka „naklejek”, filtry, widok szczegółów,
                             formularz dodawania
  hooks/useJerseys.js        ładuje z Supabase, z fallbackiem na dane startowe
  hooks/useFavorites.js      ulubione trzymane lokalnie w przeglądarce
  imageCompress.js           kompresuje zdjęcia w przeglądarce przed wysyłką
supabase/
  migrations/0001_init.sql   schemat tabeli + bucket na zdjęcia
  functions/add-jersey/      jedyna droga zapisu, weryfikuje PIN po stronie serwera
scripts/seed.mjs             jednorazowy import całej kolekcji + zdjęć
```

**Bezpieczeństwo dodawania:** tabela `jerseys` ma włączone Row Level
Security i tylko politykę odczytu — nikt nie może nic zapisać bezpośrednio
kluczem `anon`. Jedyna droga zapisu to funkcja `add-jersey`, która działa
kluczem `service_role` i sama sprawdza PIN po stronie serwera, więc PIN
nigdy nie pojawia się w kodzie strony ani w Developer Tools przeglądarki.
