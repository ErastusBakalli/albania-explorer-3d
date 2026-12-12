import type { PlacePrice, TiranaEvent, TiranaPlace } from './tiranaCatalog'
import type { Profile } from './tiranaProfile'

const number = new Intl.NumberFormat('en-GB')
export const all = (amount: number, end = amount) =>
  (amount === end ? number.format(amount) : number.format(amount) + '–' + number.format(end)) + ' ALL'

export function priceAmount(price: PlacePrice) {
  const { rate } = price
  return rate.kind === 'unknown' ? 'Check price' : all(rate.amount, rate.kind === 'fixed' ? rate.amount : rate.upper)
}

export const priceKind = (price: PlacePrice) => ({
  fixed: 'Fixed price', range: 'Published range', estimate: 'Estimate', unknown: 'Price unconfirmed',
})[price.rate.kind]

export function stopPrice(place: TiranaPlace, event?: TiranaEvent) {
  return event ? event.price : place.prices.find(({ forPlan }) => forPlan)
}

export function calculateStopCost(place: TiranaPlace, profile: Profile, event?: TiranaEvent) {
  const price = stopPrice(place, event)
  const label = price?.label ?? (event ? 'Event ticket' : 'Admission')
  const count = Math.max(1, profile.size)
  const childRate = event ? undefined : place.prices.find(({ ageUpTo }) => ageUpTo === 3)
  const children = childRate?.rate.kind === 'fixed' && childRate.rate.amount === 0
    ? Math.max(0, Math.min(count, profile.childrenUpToThree ?? 0)) : 0
  if (!price || price.rate.kind === 'unknown') {
    return { label, min: 0, max: 0, estimated: false, pending: true, quantity: 0, freeChildren: children, confirmFare: false }
  }
  const quantity = price.unit === 'table' || price.unit === 'group' ? 1 : count - children
  const min = price.rate.amount * quantity
  const max = (price.rate.kind === 'fixed' ? price.rate.amount : price.rate.upper ?? price.rate.amount) * quantity
  return { label, min, max, estimated: price.rate.kind !== 'fixed' && quantity > 0, pending: false, quantity, freeChildren: children,
    confirmFare: quantity > 0 && price.rate.kind === 'estimate' && price.unit === 'ticket' }
}

export type StopCost = ReturnType<typeof calculateStopCost>

export function summarizeCosts(stops: { place: TiranaPlace; cost: StopCost }[], taxi: boolean) {
  let confirmed = 0, minEstimate = 0, maxEstimate = 0
  const pending: string[] = []
  for (const { place, cost } of stops) {
    if (cost.pending) pending.push(place.name + ' · ' + cost.label)
    else if (cost.estimated) {
      minEstimate += cost.min
      maxEstimate += cost.max
      if (cost.confirmFare) pending.push(place.name + ' · confirm current fare')
    } else confirmed += cost.max
  }
  if (taxi && stops.length) pending.push('Taxi fares')
  return { confirmed, minEstimate, maxEstimate, pending }
}
