import { useEffect, useState } from 'react'
import { summarizeTrip } from '../services/transit.js'

export function useTripSummary(origin, dest) {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    let active = true
    summarizeTrip(origin, dest).then((journey) => {
      if (active) setSummary(journey)
    })
    return () => {
      active = false
    }
  }, [origin, dest])

  return summary
}
