// Supabase Edge Function: delete-jersey
//
// Analogicznie do add-jersey: sprawdza PIN po stronie serwera, a dopiero
// potem usuwa wiersz z bazy i zdjęcia ze Storage kluczem service_role.
// Wdrożenie: `npx supabase functions deploy delete-jersey`.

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

  let body: { pin?: string; id?: string }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Nieprawidłowe dane.' }, 400)
  }

  if (body.pin !== expectedPin) {
    return json({ error: 'Zły PIN.' }, 403)
  }

  const id = String(body.id ?? '').trim()
  if (!id) {
    return json({ error: 'Brak id koszulki.' }, 400)
  }

  // Usuń zdjęcia (jeśli są) — brak pliku nie jest błędem krytycznym.
  const { data: files } = await supabase.storage.from('jersey-photos').list(id)
  if (files && files.length > 0) {
    await supabase.storage
      .from('jersey-photos')
      .remove(files.map((f) => `${id}/${f.name}`))
  }

  const { error: delErr } = await supabase.from('jerseys').delete().eq('id', id)
  if (delErr) return json({ error: `Błąd usuwania: ${delErr.message}` }, 500)

  return json({ ok: true, id })
})