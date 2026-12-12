import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BarChart3, Building2, CalendarDays, Lightbulb, Mountain } from 'lucide-react'
import { interestCategories, interestDestinations, interestMonth, minimumInterestPlans, type InterestRow } from './businessInterest'
import { demoInterest } from './businessTracking'
import { metrics, observationProvider, officialSeries, regions, sourcesChecked, type Metric, type Observation, type Region } from './businessStatistics'
import './BusinessDashboard.css'

const number = new Intl.NumberFormat('en-GB')
const compact = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 })
const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const shortMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
const calendarDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
const monthDate = (value: string) => new Date(value + '-01T12:00:00Z')
const publicationDate = (value: string) => calendarDate.format(new Date(value + 'T12:00:00Z'))
const categoryOptions = Object.entries(interestCategories) as [InterestRow['category'], string][]
const destinationOptions = Object.entries(interestDestinations) as [InterestRow['destination'], string][]
const metricOptions = Object.keys(metrics) as Metric[]

function recentMonths() {
  const date = monthDate(interestMonth())
  return Array.from({ length: 12 }, (_, offset) => {
    const month = new Date(date)
    month.setUTCMonth(date.getUTCMonth() - offset)
    return month.toISOString().slice(0, 7)
  })
}

function MonthlyChart({ series, selected, onSelect, unit }: {
  series: Observation[]; selected: Observation; onSelect: (month: string) => void; unit: string
}) {
  const start = monthDate(series.at(-1)?.month ?? selected.month)
  start.setUTCMonth(start.getUTCMonth() - 11)
  if (selected.month < start.toISOString().slice(0, 7)) {
    start.setTime(monthDate(selected.month).getTime())
    start.setUTCMonth(start.getUTCMonth() - 11)
  }
  const first = series.at(0)?.month ?? selected.month
  const display = Array.from({ length: 12 }, (_, index) => {
    const month = new Date(start)
    month.setUTCMonth(start.getUTCMonth() + index)
    return month.toISOString().slice(0, 7)
  }).filter((month) => month >= first)
  const values = new Map(series.map((item) => [item.month, item.value]))
  const max = Math.max(1, ...display.map((month) => values.get(month) ?? 0))
  const scale = 10 ** Math.floor(Math.log10(max))
  const ceiling = Math.ceil(max / scale) * scale
  return <div className="business-chart" role="group" aria-label={'Monthly chart in ' + unit}>
    <div className="business-chart-scale" aria-hidden="true">{[1, .75, .5, .25, 0].map((step) => <span key={step}>{compact.format(ceiling * step)}</span>)}</div>
    <div className="business-chart-scroll">
      <div className="business-chart-plot">
        {display.map((month) => {
          const value = values.get(month)
          const label = monthName.format(monthDate(month))
          return <div className="business-chart-column" key={month}>
            {value === undefined ? <span className="business-chart-missing" title={label + ': No data'} aria-label={label + ': No data'} />
              : <button type="button" title={label + ' · ' + number.format(value) + ' ' + unit}
                aria-label={label + ', ' + number.format(value) + ' ' + unit} aria-pressed={month === selected.month} onClick={() => onSelect(month)}>
                <span style={{ height: (100 * value / ceiling) + '%' }} />
              </button>}
            <small aria-hidden="true">{shortMonth.format(monthDate(month))}</small>
          </div>
        })}
      </div>
    </div>
  </div>
}

function OfficialStatistics() {
  const [metric, setMetric] = useState<Metric>('entries')
  const [region, setRegion] = useState<Region>('Albania')
  const [month, setMonth] = useState('')
  const series = officialSeries(metric, metric === 'entries' ? 'Albania' : region)
  const selected = series.find((item) => item.month === month) ?? series.at(-1)
  const last = series.at(-1)
  return <section className="business-card business-official" aria-labelledby="business-official">
    <div className="business-section-heading"><span className="business-section-icon"><BarChart3 size={20} aria-hidden="true" /></span>
      <div><h2 id="business-official">Official tourism statistics</h2><p>Monthly data from INSTAT and Eurostat</p></div>
    </div>
    <div className="business-filters">
      <label>Indicator<select aria-label="Indicator" value={metric} onChange={(event) => { setMetric(event.target.value as Metric); setMonth('') }}>
        {metricOptions.map((option) => <option key={option} value={option}>{metrics[option].label}</option>)}
      </select></label>
      <label>Region<select aria-label="Region" value={metric === 'entries' ? 'Albania' : region} disabled={metric === 'entries'} onChange={(event) => { setRegion(event.target.value as Region); setMonth('') }}>
        {Object.entries(regions).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <label>Month<select aria-label="Month" value={selected?.month ?? ''} onChange={(event) => setMonth(event.target.value)} disabled={!selected}>
        {!selected && <option value="">No data</option>}
        {[...series].reverse().map(({ month }) => <option key={month} value={month}>{monthName.format(monthDate(month))}</option>)}
      </select></label>
    </div>
    {selected ? <>
      <p className="business-measure" aria-live="polite"><strong>{number.format(selected.value)}</strong>
        <span>{metrics[metric].unit} · {monthName.format(monthDate(selected.month))}</span></p>
      <MonthlyChart series={series} selected={selected} onSelect={setMonth} unit={metrics[metric].unit} />
      <div className="business-source"><p>{metrics[metric].detail}</p>
        <p><a href={selected.source} target="_blank" rel="noreferrer">{observationProvider(selected)} {metric === 'nights' ? 'dataset' : selected.published ? 'release' : 'source tables'} <ArrowUpRight size={13} aria-hidden="true" /></a>
          {selected.published && ' · ' + (metric === 'nights' ? 'Dataset updated ' : 'Published ') + publicationDate(selected.published)}
          {last && ' · Latest available month: ' + monthName.format(monthDate(last.month))}
        </p>
        {selected.snapshot && <p>Albania Tourism AI · {selected.snapshot}</p>}
        <p>Sources checked <time dateTime={sourcesChecked}>{publicationDate(sourcesChecked)}</time>.{metric === 'nights' && ' Regional nights are available through December 2025.'}</p>
      </div>
    </> : <p>No published observations are available for this selection.</p>}
  </section>
}

function Recommendation({ best, demo }: { best?: InterestRow; demo: boolean }) {
  const north = officialSeries('visitors', 'North').at(-1)
  const previous = north && officialSeries('visitors', 'North').find(({ month }) => month === (Number(north.month.slice(0, 4)) - 1) + north.month.slice(4))
  const food = best?.category === 'food'
  const activity = best?.category === 'sights'
  return <section className="business-card business-idea" aria-labelledby="business-idea">
    <div className="business-section-heading"><span className="business-section-icon"><Lightbulb size={21} aria-hidden="true" /></span>
      <h2 id="business-idea">What could my business try?</h2>
    </div>
    {best ? <>
      {demo && <p className="business-demo-label">Demo data</p>}
      <h3>{food ? 'Test a tasting menu with a bookable lunch slot.' : activity
        ? 'Offer a bookable 60-minute visit with a clear meeting point.'
        : 'Publish a dated lineup with the door price and reservation link.'}</h3>
      <p>{interestDestinations[best.destination]} recorded <strong>{number.format(best.additions)} additions</strong> to {interestCategories[best.category]} across {number.format(best.plans)} distinct My day lists in {monthName.format(monthDate(best.month))}. Track bookings from the offer before expanding it.</p>
    </> : north ? <>
      <h3>Try a pre-order takeaway breakfast for early departures.</h3>
      <p>The Northern region recorded <strong>{number.format(north.value)} non-resident guest arrivals</strong> in {monthName.format(monthDate(north.month))}.
        {previous ? ' The same month a year earlier recorded ' + number.format(previous.value) + '.' : ''} Test uptake for one week at your property.</p>
      <a href={north.source} target="_blank" rel="noreferrer">INSTAT accommodation release <ArrowUpRight size={13} aria-hidden="true" /></a>
    </> : <p>A suggestion will appear when an official indicator or an eligible interest sample is available.</p>}
  </section>
}

export function BusinessDashboard() {
  const [mode, setMode] = useState<'live' | 'demo'>('live')
  const [month, setMonth] = useState(interestMonth)
  const [destination, setDestination] = useState('all')
  const [category, setCategory] = useState('all')
  const [live, setLive] = useState<InterestRow[] | null>(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetch(import.meta.env.BASE_URL + 'api/business-interest', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Unavailable')
        return response.json() as Promise<{ rows: InterestRow[] }>
      })
      .then((data) => setLive(data.rows))
      .catch(() => { if (!controller.signal.aborted) setUnavailable(true) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const title = document.title
    document.title = 'For businesses · Albania Explorer 3D'
    return () => { document.title = title }
  }, [])

  const source = mode === 'demo' ? demoInterest(month) : (live ?? [])
  const rows = source.filter((row) => row.month === month
    && (destination === 'all' || destination === row.destination) && (category === 'all' || category === row.category))
  const best = rows.find((row) => row.plans >= minimumInterestPlans && row.category !== 'destination')
  const pending = mode === 'live' && live === null && !unavailable
  const latestEntries = officialSeries('entries', 'Albania').at(-1)

  return <div className="business-page">
    <header className="tirana-header"><div className="tirana-shell tirana-header-inner">
      <a className="tirana-brand business-brand" href="#"><span className="tirana-brand-icon"><Mountain size={20} aria-hidden="true" /></span><span>Albania Explorer <b>3D</b></span></a>
      <a className="tirana-outline" href="#"><ArrowLeft size={16} aria-hidden="true" /> Travel guide</a>
    </div></header>
    <main className="tirana-shell business-main">
      <section className="business-hero" aria-labelledby="business-title">
        <div><p className="business-kicker"><Building2 size={17} aria-hidden="true" /> For businesses</p>
          <h1 id="business-title">Tourism trends<br /> in Albania</h1>
          <p>See how travel changes by month and what visitors are saving as they plan a trip.</p></div>
        {latestEntries && <div className="business-hero-stat"><span><CalendarDays size={17} aria-hidden="true" /> {monthName.format(monthDate(latestEntries.month))}</span>
          <strong>{number.format(latestEntries.value)}</strong><span>Foreign citizen entries · INSTAT</span></div>}
      </section>
      <div className="business-top-grid">
        <OfficialStatistics />
        <Recommendation best={best} demo={mode === 'demo'} />
      </div>
      <section className="business-card business-interest" aria-labelledby="business-interest">
        <div className="business-interest-head">
          <div className="business-section-heading"><span className="business-section-icon"><Building2 size={20} aria-hidden="true" /></span>
            <div><h2 id="business-interest">Travel planning interest</h2><p>Destination searches and Add to My day actions</p></div>
          </div>
          <div className="business-switch" role="group" aria-label="Interest data source">
            <button type="button" aria-pressed={mode === 'live'} onClick={() => setMode('live')}>Live data</button>
            <button type="button" aria-pressed={mode === 'demo'} onClick={() => setMode('demo')}>Demo data</button>
          </div>
        </div>
        {mode === 'demo' && <p className="business-demo-note"><strong>Demo data</strong> includes examples and actions from this browser. These totals illustrate the dashboard.</p>}
        <div className="business-filters">
          <label>Activity month<select aria-label="Activity month" value={month} onChange={(event) => setMonth(event.target.value)}>
            {recentMonths().map((option) => <option key={option} value={option}>{monthName.format(monthDate(option))}</option>)}
          </select></label>
          <label>Destination<select aria-label="Destination" value={destination} onChange={(event) => setDestination(event.target.value)}>
            <option value="all">All destinations</option>{destinationOptions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
          <label>Category<select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All categories</option>{categoryOptions.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
        </div>
        {rows.length ? <>
          <div className="business-table-scroll"><table className="business-table">
            <thead><tr><th scope="col">Destination & category</th><th scope="col">Searches</th><th scope="col">Additions</th><th scope="col">My day plans</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.destination + '/' + row.category}>
              <th scope="row">{interestDestinations[row.destination]} <small>{interestCategories[row.category]}</small></th>
              <td>{row.category === 'destination' ? number.format(row.searches) : '—'}</td>
              <td>{row.category !== 'destination' ? number.format(row.additions) : '—'}</td><td>{number.format(row.plans)}</td>
            </tr>)}</tbody>
          </table></div>
          <p className="business-method">Searches count confirmed destination selections. Plans count distinct browser trip lists with a saved place for that destination and month, linked to the action in each row.</p>
          {rows.some((row) => row.ages.length > 0) && <details className="business-ages"><summary>Self-reported age bands</summary>
            <ul>{rows.flatMap((row) => row.ages.map((age) => <li key={row.destination + row.category + age.band}>
              {interestDestinations[row.destination]} · {interestCategories[row.category]} · {age.band}: {age.plans} plans
            </li>))}</ul>
            <p>Small groups are hidden.</p>
          </details>}
        </> : <p className="business-empty" role="status">{pending ? 'Loading interest indicators…' : unavailable && mode === 'live'
          ? 'Live interest data is unavailable. Official statistics are above.'
          : mode === 'demo' ? 'No demo activity for these filters.'
            : 'There is not enough live activity for these filters. The recommendation uses official statistics.'}</p>}
      </section>
    </main>
  </div>
}
