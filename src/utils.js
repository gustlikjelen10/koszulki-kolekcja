// Kolumna "typ" w arkuszu ma dziesiątki wariantów tekstu
// (np. "Trzecia (Third) / Edycja Jubileuszowa"). Zamiast wymuszać
// jeden sztywny słownik, grupujemy po pierwszym dopasowanym słowie
// kluczowym — surowa wartość zawsze zostaje pokazana w szczegółach.
const TYPE_GROUPS = [
  ['Bramkarska', /bramkar/i],
  ['Treningowa', /trening|rozgrzew/i],
  ['Specjalna', /specjal|okoliczno|jubileusz/i],
  ['Trzecia', /trzecia|third/i],
  ['Wyjazdowa', /wyjazdow|away/i],
  ['Domowa', /domowa|home/i],
  ['Przedmeczowa', /przedmeczow/i],
  ['Custom', /custom|fanowsk/i],
]

export function typeGroup(rawType) {
  const found = TYPE_GROUPS.find(([, re]) => re.test(rawType))
  return found ? found[0] : 'Inne'
}

export function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean).map((v) => v.trim()))].sort((a, b) =>
    a.localeCompare(b, 'pl')
  )
}

export function matchesQuery(jersey, query) {
  if (!query) return true
  const q = query.toLowerCase()
  return [
    jersey.club,
    jersey.country,
    jersey.league,
    jersey.season,
    jersey.manufacturer,
    jersey.player_number,
    jersey.type,
  ]
    .filter(Boolean)
    .some((field) => field.toLowerCase().includes(q))
}
