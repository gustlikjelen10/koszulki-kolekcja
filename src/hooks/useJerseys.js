import { useEffect, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../supabaseClient'
import seedData from '../data/seed-jerseys.json'

export function useJerseys() {
  const [jerseys, setJerseys] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [source, setSource] = useState('seed') // 'seed' | 'supabase'

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!isSupabaseConfigured) {
      setJerseys(seedData)
      setSource('seed')
      setLoading(false)
      return
    }

    const { data, error: err } = await supabase
      .from('jerseys')
      .select('*')
      .order('id', { ascending: true })

    if (err) {
      // Baza nieosiągalna — pokaż dane startowe zamiast pustego ekranu.
      setJerseys(seedData)
      setSource('seed')
      setError(err.message)
    } else {
      setJerseys(data)
      setSource('supabase')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { jerseys, loading, error, source, reload: load }
}
