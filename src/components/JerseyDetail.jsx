import { useEffect } from 'react'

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

export default function JerseyDetail({ jersey, onClose }) {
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

  if (!jersey) return null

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
        </div>
      </div>
    </div>
  )
}