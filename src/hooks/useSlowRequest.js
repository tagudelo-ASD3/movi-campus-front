import { useEffect, useState } from 'react'

const SLOW_REQUEST_MS = 4000

export function useSlowRequest(loading) {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    if (!loading) {
      setSlow(false)
      return undefined
    }
    const timer = setTimeout(() => setSlow(true), SLOW_REQUEST_MS)
    return () => clearTimeout(timer)
  }, [loading])

  return slow
}
