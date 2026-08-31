import JerseyCard from './JerseyCard.jsx'

export default function JerseyGrid({ jerseys, favorites, onToggleFav, onOpen, onAddClick }) {
  if (jerseys.length === 0) {
    return (
      <div className="empty-state">
        Brak koszulek spełniających te kryteria.
      </div>
    )
  }

  return (
    <div className="grid">
      {jerseys.map((j) => (
        <JerseyCard
          key={j.id}
          jersey={j}
          isFav={favorites.has(j.id)}
          onToggleFav={onToggleFav}
          onOpen={onOpen}
        />
      ))}
      <div className="card card--add" role="button" tabIndex={0} onClick={onAddClick}>
        <span className="card--add__plus">+</span>
        <span className="card--add__label">Dodaj koszulkę</span>
      </div>
    </div>
  )
}
