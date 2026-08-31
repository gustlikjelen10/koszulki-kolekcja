import { useState } from 'react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'
import { compressImage } from '../imageCompress'

const EMPTY = {
  club: '',
  league: '',
  country: '',
  continent: '',
  season: '',
  type: '',
  manufacturer: '',
  player_number: '',
  size: '',
  condition: '',
  version_details: '',
  provenance: '',
  trivia: '',
}

export default function AddJerseyForm({ onBack, onSaved }) {
  const [pin, setPin] = useState('')
  const [fields, setFields] = useState(EMPTY)
  const [front, setFront] = useState(null)
  const [back, setBack] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'error' | 'ok', text }

  const setField = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage(null)

    if (!isSupabaseConfigured) {
      setMessage({
        type: 'error',
        text: 'Baza danych nie jest jeszcze podłączona (brak VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).',
      })
      return
    }
    if (!pin) {
      setMessage({ type: 'error', text: 'Podaj PIN.' })
      return
    }
    if (!fields.club) {
      setMessage({ type: 'error', text: 'Pole "Klub / Reprezentacja" jest wymagane.' })
      return
    }

    setBusy(true)
    try {
      const formData = new FormData()
      formData.append('pin', pin)
      Object.entries(fields).forEach(([k, v]) => formData.append(k, v))

      if (front) {
        const compressed = await compressImage(front)
        formData.append('photo_front', compressed, 'front.jpg')
      }
      if (back) {
        const compressed = await compressImage(back)
        formData.append('photo_back', compressed, 'back.jpg')
      }

      const { data, error } = await supabase.functions.invoke('add-jersey', {
        body: formData,
      })

      if (error) throw error
      if (data?.error) throw new Error(data.error)

      setMessage({ type: 'ok', text: `Dodano koszulkę ${data?.id ?? ''}. Dzięki!` })
      setFields(EMPTY)
      setFront(null)
      setBack(null)
      setPin('')
      onSaved?.()
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.message?.includes('403') || /pin/i.test(err.message || '')
          ? 'Zły PIN.'
          : `Nie udało się zapisać: ${err.message || 'nieznany błąd'}`,
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="wrap formpage">
      <a className="link-back" href="#" onClick={(e) => { e.preventDefault(); onBack() }}>
        ← Wróć do kolekcji
      </a>
      <h2 className="header__title" style={{ fontSize: '1.8rem', marginBottom: '1.5rem' }}>
        Dodaj koszulkę
      </h2>

      {message && (
        <div className={`formmsg formmsg--${message.type === 'ok' ? 'ok' : 'error'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>PIN</label>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label>Klub / Reprezentacja *</label>
            <input value={fields.club} onChange={setField('club')} required />
          </div>
          <div className="field">
            <label>Liga</label>
            <input value={fields.league} onChange={setField('league')} />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Kraj</label>
            <input value={fields.country} onChange={setField('country')} />
          </div>
          <div className="field">
            <label>Kontynent</label>
            <input value={fields.continent} onChange={setField('continent')} />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Sezon</label>
            <input
              value={fields.season}
              onChange={setField('season')}
              placeholder="np. 2024/2025"
            />
          </div>
          <div className="field">
            <label>Typ</label>
            <input
              value={fields.type}
              onChange={setField('type')}
              placeholder="np. Domowa, Wyjazdowa…"
            />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Producent</label>
            <input value={fields.manufacturer} onChange={setField('manufacturer')} />
          </div>
          <div className="field">
            <label>Zawodnik / numer</label>
            <input value={fields.player_number} onChange={setField('player_number')} />
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>Rozmiar</label>
            <input value={fields.size} onChange={setField('size')} />
          </div>
          <div className="field">
            <label>Stan</label>
            <input value={fields.condition} onChange={setField('condition')} />
          </div>
        </div>

        <div className="field">
          <label>Detale wersji</label>
          <textarea value={fields.version_details} onChange={setField('version_details')} />
        </div>

        <div className="field">
          <label>Pochodzenie</label>
          <input value={fields.provenance} onChange={setField('provenance')} />
        </div>

        <div className="field">
          <label>Ciekawostki</label>
          <textarea value={fields.trivia} onChange={setField('trivia')} />
        </div>

        <div className="field-row">
          <div className="field">
            <label>Zdjęcie — przód</label>
            <input type="file" accept="image/*" onChange={(e) => setFront(e.target.files[0])} />
          </div>
          <div className="field">
            <label>Zdjęcie — tył</label>
            <input type="file" accept="image/*" onChange={(e) => setBack(e.target.files[0])} />
          </div>
        </div>

        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Zapisywanie…' : 'Zapisz koszulkę'}
        </button>
      </form>
    </div>
  )
}
