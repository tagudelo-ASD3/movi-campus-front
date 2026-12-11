const UBER_LINK = 'https://m.uber.com/ul/'

// Universal link of Uber: it opens the app when it is installed and the web otherwise.
// Prices and arrival times need a partner key, so Uber shows them in its own screen.
export function buildUberLink(dropoff) {
  const params = new URLSearchParams({ action: 'setPickup', pickup: 'my_location' })
  if (dropoff) {
    params.set('dropoff[latitude]', String(dropoff.lat))
    params.set('dropoff[longitude]', String(dropoff.lon))
    params.set('dropoff[nickname]', dropoff.name)
  }
  return `${UBER_LINK}?${params.toString()}`
}
