export const interestDestinations = { tirana: 'Tirana', berat: 'Berat', gjirokaster: 'Gjirokastër', theth: 'Theth', saranda: 'Saranda' } as const
export const interestCategories = { destination: 'Destination search', sights: 'Things to do', food: 'Eat & drink', nightlife: 'Nightlife' } as const
export const minimumInterestPlans = 10

export type InterestEvent = {
  id: string; month: string; journey: string; destination: keyof typeof interestDestinations;
  category: keyof typeof interestCategories; action: 'search' | 'add'; age?: string
}
export type InterestRow = {
  month: string; destination: InterestEvent['destination']; category: InterestEvent['category'];
  searches: number; additions: number; plans: number; ages: { band: string; plans: number }[]
}

const monthFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Tirane', year: 'numeric', month: '2-digit' })
export function interestMonth(now = new Date()) {
  const fields = monthFormatter.formatToParts(now)
  return fields.find(({ type }) => type === 'year')?.value + '-' + fields.find(({ type }) => type === 'month')?.value
}

export function aggregateInterest(events: InterestEvent[], minimum = minimumInterestPlans): InterestRow[] {
  const cells = new Map<string, InterestEvent[]>()
  const seen = new Set<string>()
  const savedJourneys = new Set<string>()
  const trip = ({ month, destination, journey }: InterestEvent) => [month, destination, journey].join('/')
  for (const event of events) {
    if (seen.has(event.id)) continue
    seen.add(event.id)
    if (event.action === 'add') savedJourneys.add(trip(event))
    const key = [event.month, event.destination, event.category].join('/')
    const cell = cells.get(key) ?? []
    cell.push(event)
    cells.set(key, cell)
  }

  return [...cells.values()].flatMap((events) => {
    if (new Set(events.map(({ journey }) => journey)).size < minimum) return []
    const { month, destination, category } = events[0]
    const saved = events.filter(({ action }) => action === 'add')
    const plans = new Set(events.filter((event) => savedJourneys.has(trip(event))).map(({ journey }) => journey)).size
    const declared = new Map<string, Set<string>>()
    for (const { age, journey } of saved) {
      const bands = declared.get(journey) ?? new Set<string>()
      if (age) bands.add(age)
      declared.set(journey, bands)
    }
    const ageTotals = new Map<string, number>()
    for (const bands of declared.values()) {
      if (bands.size !== 1) continue
      const [band] = bands
      ageTotals.set(band, (ageTotals.get(band) ?? 0) + 1)
    }
    const ages = [...ageTotals].filter(([, count]) => count >= minimumInterestPlans)
      .map(([band, plans]) => ({ band, plans }))
    const withheld = plans - ages.reduce((sum, age) => sum + age.plans, 0)
    return [{ month, destination, category, searches: events.length - saved.length, additions: saved.length, plans,
      ages: withheld > 0 && withheld < minimumInterestPlans ? [] : ages }]
  }).sort((a, b) => b.month.localeCompare(a.month) || b.additions - a.additions || b.searches - a.searches)
}
