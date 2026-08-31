import { useMemo, useState } from 'react'
import Header from './components/Header.jsx'
import FilterBar from './components/FilterBar.jsx'
import JerseyGrid from './components/JerseyGrid.jsx'
import JerseyDetail from './components/JerseyDetail.jsx'
import AddJerseyForm from './components/AddJerseyForm.jsx'
import { useJerseys } from './hooks/useJerseys.js'
import { useFavorites } from './hooks/useFavorites.js'
import { typeGroup, uniqueSorted, matchesQuery } from './utils.js'

export default function App() {
  const { jerseys, loading, reload } = useJerseys()
  const { favorites, toggle } = useFavorites()

  const [query, setQuery] = useState('')
  const [continent, setContinent] = useState(null)
  const [type, setType] = useState(null)
  const [showFavorites, setShowFavorites] = useState(false)
  const [selected, setSelected] = useState(null)
  const [view, setView] = useState('grid') // 'grid' | 'add'

  const enriched = useMemo(
    () => jerseys.map((j) => ({ ...j, type_group: typeGroup(j.type || '') })),
    [jerseys]
  )

  const continents = useMemo(() => uniqueSorted(enriched.map((j) => j.continent)), [enriched])
  const typeGroups = useMemo(
    () => uniqueSorted(enriched.map((j) => j.type_group)),
    [enriched]
  )

  const filtered = useMemo(() => {
    return enriched.filter((j) => {
      if (showFavorites && !favorites.has(j.id)) return false
      if (continent && j.continent !== continent) return false
      if (type && j.type_group !== type) return false
      if (!matchesQuery(j, query)) return false
      return true
    })
  }, [enriched, query, continent, type, showFavorites, favorites])

  if (view === 'add') {
    return (
      <div className="app">
        <AddJerseyForm
          onBack={() => setView('grid')}
          onSaved={() => {
            reload()
            setView('grid')
          }}
        />
      </div>
    )
  }

  return (
    <div className="app">
      <Header count={filtered.length} total={enriched.length} />
      <div className="wrap">
        <FilterBar
          query={query}
          onQuery={setQuery}
          continents={continents}
          activeContinent={continent}
          onContinent={setContinent}
          typeGroups={typeGroups}
          activeType={type}
          onType={setType}
          showFavorites={showFavorites}
          onToggleFavorites={() => setShowFavorites((v) => !v)}
        />

        {loading ? (
          <div className="empty-state">Ładowanie kolekcji…</div>
        ) : (
          <JerseyGrid
            jerseys={filtered}
            favorites={favorites}
            onToggleFav={toggle}
            onOpen={setSelected}
            onAddClick={() => setView('add')}
          />
        )}
      </div>

      <JerseyDetail
        jersey={selected}
        onClose={() => setSelected(null)}
        onDeleted={() => {
          reload()
          setSelected(null)
        }}
      />
    </div>
  )
}