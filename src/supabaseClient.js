import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Gdy zmienne środowiskowe nie są ustawione (np. lokalny podgląd bez
// skonfigurowanego Supabase), aplikacja i tak się uruchomi — po prostu
// korzysta z danych startowych z src/data/seed-jerseys.json.
export const supabase = url && anonKey ? createClient(url, anonKey) : null
export const isSupabaseConfigured = Boolean(supabase)
