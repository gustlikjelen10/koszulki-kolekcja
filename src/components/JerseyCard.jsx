export default function JerseyCard({ jersey, isFav, onToggleFav, onOpen }) {
  const number = jersey.id.replace('KOSZ-', '')

  return (
    <div
      className="card"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(jersey)}
      onKeyDown={(e) => (e.key === 'Enter' ? onOpen(jersey) : null)}
    >
      <span className="card__badge">#{number}</span>
      <button
        className={'card__fav' + (isFav ? ' is-fav' : '')}
        onClick={(e) => {
          e.stopPropagation()
          onToggleFav(jersey.id)
        }}
        aria-label={isFav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
      >
        {isFav ? '★' : '☆'}
      </button>

      <div className="card__photo">
        {jersey.photo_front_url ? (
          <img src={jersey.photo_front_url} alt={jersey.club} loading="lazy" />
        ) : (
          <span className="card__photo--empty">?</span>
        )}
      </div>

      <div className="card__body">
        <p className="card__club">{jersey.club}</p>
        <div className="card__meta">
          <span>{jersey.season}</span>
          <span>{jersey.type_group}</span>
        </div>
      </div>
    </div>
  )
}
