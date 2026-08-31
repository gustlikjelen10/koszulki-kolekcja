import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'

const FIELDS = [
  ['Liga', 'league'],
  ['Kraj', 'country'],
  ['Kontynent', 'continent'],
  ['Producent', 'manufacturer'],
  ['Zawodnik / numer', 'player_number'],
  ['Rozmiar', 'size'],
  ['Stan', 'condition'],
  ['Pochodzenie', 'provenance'],
]

export default function JerseyDetail({ jersey, onClose, onDeleted }) {
  const [confirming, setConfirming] = useState(false)
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!jersey) return
    const onKey = (e) => (e.key === 'Escape' ? onClose() : null)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [jersey, onClose])

  // Reset stanu usuwania za każdym razem, gdy otwierana jest inna koszulka.
  useEffect(() => {
    setConfirming(false)
    setPin('')
    setError(null)
    setBusy(false)
  }, [jersey?.id])

  if (!jersey) return null

  async function handleDelete() {
    if (!isSupabaseConfigured) {
      setError('Baza danych nie jest podłączona.')
      return
    }
    if (!pin) {
      setError('Podaj PIN.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const { data, error: err } = await supabase.functions.invoke('delete-jersey', {
        body: { pin, id: jersey.id },
      })
      if (err) throw err
      if (data?.error) throw new Error(data.error)
      onDeleted?.()
    } catch (e) {
      setError(/pin/i.test(e.message || '') ? 'Zły PIN.' : `Nie udało się usunąć: ${e.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="detail" onClick={(e) => e.stopPropagation()}>
        <button className="detail__close" onClick={onClose} aria-label="Zamknij">
          ✕
        </button>

        <div className="detail__photos">
          {jersey.photo_front_url ? (
            <img src={jersey.photo_front_url} alt={`${jersey.club} — przód`} />
          ) : (
            <div className="detail__photo-empty">Brak zdjęcia (przód)</div>
          )}
          {jersey.photo_back_url ? (
            <img src={jersey.photo_back_url} alt={`${jersey.club} — tył`} />
          ) : (
            <div className="detail__photo-empty">Brak zdjęcia (tył)</div>
          )}
        </div>

        <div className="detail__body">
          <span className="detail__badge">{jersey.id}</span>
          <h2 className="detail__title">{jersey.club}</h2>
          <p className="detail__subtitle">
            {jersey.season} · {jersey.type}
          </p>

          <div className="detail__grid">
            {FIELDS.map(([label, key]) =>
              jersey[key] ? (
                <div className="detail__field" key={key}>
                  <label>{label}</label>
                  <div>{jersey[key]}</div>
                </div>
              ) : null
            )}
          </div>

          {jersey.version_details && (
            <div className="detail__section">
              <h3>Detale wersji</h3>
              <p>{jersey.version_details}</p>
            </div>
          )}

          {jersey.trivia && (
            <div className="detail__section">
              <h3>Ciekawostki</h3>
              <p>{jersey.trivia}</p>
            </div>
          )}

          <div className="detail__danger">
            {!confirming ? (
              <button className="btn btn--danger-ghost" onClick={() => setConfirming(true)}>
                Usuń koszulkę
              </button>
            ) : (
              <div className="delete-confirm">
                {error && <div className="formmsg formmsg--error">{error}</div>}
                <p className="delete-confirm__text">
                  Ta operacja jest nieodwracalna. Podaj PIN, żeby potwierdzić usunięcie{' '}
                  <b>{jersey.club}</b> ({jersey.id}).
                </p>
                <div className="field-row">
                  <input
                    type="password"
                    inputMode="numeric"
                    placeholder="PIN"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    autoComplete="off"
                  />
                  <button className="btn btn--danger" onClick={handleDelete} disabled={busy}>
                    {busy ? 'Usuwanie…' : 'Potwierdź usunięcie'}
                  </button>
                </div>
                <button
                  className="btn btn--ghost"
                  style={{ marginTop: '0.6rem' }}
                  onClick={() => {
                    setConfirming(false)
                    setPin('')
                    setError(null)
                  }}
                >
                  Anuluj
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}