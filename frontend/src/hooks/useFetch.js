import { useState, useEffect } from 'react'

// fetchFn: a function from api.js that takes an AbortSignal, e.g. getDashboard
// deps:    values that should trigger a reload, e.g. [year]
export default function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(fetchFn))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!fetchFn) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetchFn(controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading, error }
}