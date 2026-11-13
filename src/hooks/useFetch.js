import { useState, useEffect } from 'react'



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
    
  }, deps)

  return { data, loading, error }
}