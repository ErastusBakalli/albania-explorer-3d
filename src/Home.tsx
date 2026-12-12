import { useSyncExternalStore } from 'react'
import App from './App'
import { TiranaGuide } from './TiranaGuide'
import { BusinessDashboard } from './BusinessDashboard'

function subscribeLocation(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function Home() {
  const hash = useSyncExternalStore(subscribeLocation, () => window.location.hash)
  if (hash === '#explore' || hash.startsWith('#explore/')) {
    const [, destination, mode] = hash.split('/')
    return <App key={hash} initialDestination={destination} personalizedPlan={destination === 'theth' && mode === 'plan'} />
  }
  const business = hash === '#/businesses'
  return <>
    <div hidden={business}><TiranaGuide /></div>
    {business && <BusinessDashboard />}
  </>
}
