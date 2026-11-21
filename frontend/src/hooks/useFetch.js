import { useState, useEffect } from 'react'
import { apiGet } from '../services/api'

// source can be either:
//   - a function from api.js that takes an AbortSignal:  useFetch(getDashboard)
//   - a path on our backend, sent with the login token:   useFetch('/products?q=unga')
// deps: extra values that should trigger a reload, e.g. [year]
export default function useFetch(source, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(source))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!source) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const run =
      typeof source === 'function' ? source : (signal) => apiGet(source, signal)

    run(controller.signal)
      .then(setData)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, typeof source === 'string' ? [source, ...deps] : deps)

  return { data, loading, error }
}