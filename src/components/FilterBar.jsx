export default function FilterBar({
  query,
  onQuery,
  continents,
  activeContinent,
  onContinent,
  typeGroups,
  activeType,
  onType,
  showFavorites,
  onToggleFavorites,
}) {
  return (
    <div className="filters">
      <div className="filters__search">
        <span aria-hidden="true">🔍</span>
        <input
          type="search"
          placeholder="Szukaj klubu, kraju, sezonu, producenta…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </div>

      <div className="chiprow" role="tablist" aria-label="Kontynent">
        <button
          className={'chip' + (activeContinent === null ? ' is-active' : '')}
          onClick={() => onContinent(null)}
        >
          Wszystkie
        </button>
        <button
          className={'chip' + (showFavorites ? ' is-active' : '')}
          onClick={onToggleFavorites}
        >
          ★ Ulubione
        </button>
        {continents.map((c) => (
          <button
            key={c}
            className={'chip' + (activeContinent === c ? ' is-active' : '')}
            onClick={() => onContinent(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="chiprow" role="tablist" aria-label="Typ koszulki">
        <button
          className={'chip' + (activeType === null ? ' is-active' : '')}
          onClick={() => onType(null)}
        >
          Każdy typ
        </button>
        {typeGroups.map((t) => (
          <button
            key={t}
            className={'chip' + (activeType === t ? ' is-active' : '')}
            onClick={() => onType(t)}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}
