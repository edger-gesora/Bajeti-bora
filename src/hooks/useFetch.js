import { useState, useEffect } from 'react'


export default function useFetch(url, options) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(url))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!url) return


export default function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(fetchFn))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!fetchFn) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)


    fetch(url, { ...options, signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`)
        return res.json()
      })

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
  }, [url])

    
  }, deps)


  return { data, loading, error }
}