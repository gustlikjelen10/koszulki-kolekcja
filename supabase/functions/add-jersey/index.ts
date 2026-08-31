// Supabase Edge Function: add-jersey
//
// Jedyna droga zapisu do bazy. Sprawdza PIN po stronie serwera
// (sekret ustawiony jako zmienna środowiskowa ADD_JERSEY_PIN, nigdy
// nie trafia do kodu front-endu), a dopiero potem zapisuje zdjęcia
// do Storage i wiersz do tabeli `jerseys` kluczem service_role, który
// omija RLS. Wdrożenie: `supabase functions deploy add-jersey`.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  const expectedPin = Deno.env.get('ADD_JERSEY_PIN')
  if (!expectedPin) {
    return json({ error: 'Serwer nie ma ustawionego ADD_JERSEY_PIN.' }, 500)
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return json({ error: 'Nieprawidłowe dane formularza.' }, 400)
  }

  const pin = String(form.get('pin') ?? '')
  if (pin !== expectedPin) {
    return json({ error: 'Zły PIN.' }, 403)
  }

  const club = String(form.get('club') ?? '').trim()
  if (!club) {
    return json({ error: 'Pole "club" jest wymagane.' }, 400)
  }

  const textFields = [
    'league', 'country', 'continent', 'season', 'type', 'manufacturer',
    'player_number', 'size', 'condition', 'version_details', 'provenance', 'trivia',
  ] as const

  const row: Record<string, string | null> = { club }
  for (const key of textFields) {
    const v = form.get(key)
    row[key] = v ? String(v).trim() || null : null
  }

  // Kolejny wolny numer KOSZ-XXX
  const { data: last, error: lastErr } = await supabase
    .from('jerseys')
    .select('id')
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (lastErr) return json({ error: `Błąd bazy: ${lastErr.message}` }, 500)

  const lastNum = last?.id ? parseInt(last.id.replace('KOSZ-', ''), 10) : 0
  const nextId = `KOSZ-${String((Number.isFinite(lastNum) ? lastNum : 0) + 1).padStart(3, '0')}`

  async function uploadPhoto(field: string, suffix: 'front' | 'back') {
    const file = form.get(field)
    if (!(file instanceof File)) return null
    const path = `${nextId}/${suffix}.jpg`
    const { error: upErr } = await supabase.storage
      .from('jersey-photos')
      .upload(path, file, { contentType: 'image/jpeg', upsert: true })
    if (upErr) throw new Error(`Upload zdjęcia (${suffix}) nie powiódł się: ${upErr.message}`)
    const { data: pub } = supabase.storage.from('jersey-photos').getPublicUrl(path)
    return pub.publicUrl
  }

  try {
    row.photo_front_url = await uploadPhoto('photo_front', 'front')
    row.photo_back_url = await uploadPhoto('photo_back', 'back')
  } catch (e) {
    return json({ error: (e as Error).message }, 500)
  }

  const { error: insErr } = await supabase.from('jerseys').insert({ id: nextId, ...row })
  if (insErr) return json({ error: `Błąd zapisu: ${insErr.message}` }, 500)

  return json({ id: nextId })
})
