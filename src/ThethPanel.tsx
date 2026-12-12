import { useEffect, useRef } from 'react'
import { ArrowUpRight, CalendarDays, Church, Clock3, Droplets, ExternalLink, Landmark, MapPin, Waves, X } from 'lucide-react'
import type { Destination } from './destinations'
import { GoogleVisitorReviews } from './GoogleVisitorReviews'
import { addMinutes, stopMinutes, thethSources, type Minutes, type PointOfInterest, type VisitFact } from './thethCatalog'

const icons = { church: Church, tower: Landmark, waterfall: Waves, pools: Waves, spring: Droplets }

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const checked = (date: string) => dateFormat.format(new Date(date))

function formatMinutes([min, max]: Minutes) {
  if (max < 60) return `${min === max ? min : `${min}–${max}`} min`
  const hours = (value: number) => {
    const h = Math.floor(value / 60)
    const m = value % 60
    return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`
  }
  return min === max ? hours(min) : `${hours(min)}–${hours(max)}`
}

function SourceLink({ record, field }: { record: VisitFact<unknown>; field: string }) {
  const source = thethSources[record.source]
  const label = `${field} source: ${source.title}. Checked ${checked(record.checkedOn)}.`
  return (
    <a className="fact-source" href={source.url} target="_blank" rel="noreferrer" title={label} aria-label={label}>
      <ExternalLink size={12} aria-hidden="true" />
    </a>
  )
}

function FactRow({ name, record, value }: { name: string; record: VisitFact<unknown> | null; value?: string }) {
  return (
    <div className="visit-row">
      <dt>{name}</dt>
      <dd>
        {record ? value ?? String(record.value) : <span className="unconfirmed">Unconfirmed</span>}
        {record?.estimate && <span className="estimate">Estimate</span>}
        {record && <SourceLink record={record} field={name} />}
      </dd>
    </div>
  )
}

type Transfer = NonNullable<PointOfInterest['visit']['transfer']>

function TransferNotice({ transfer }: { transfer: Transfer }) {
  return (
    <section className="transfer-notice" aria-label="Transport schedule">
      <strong>Shuttle timetable <span className={transfer.shuttleTimetable ? undefined : 'unconfirmed'}>
        {transfer.shuttleTimetable?.value ?? 'Unconfirmed'}
      </span></strong>
      <p>{transfer.route.value}. {formatMinutes(transfer.oneWay.value)} each way <span className="estimate">Estimate</span>
        <SourceLink record={transfer.oneWay} field="Road transfer" />
      </p>
      <p>{transfer.advice}</p>
    </section>
  )
}

function StopDetails({ point }: { point: PointOfInterest }) {
  const { visit } = point
  const walk = visit.walking.value
  const records = [
    visit.activity, visit.access, visit.duration, visit.walking, visit.season, visit.hours,
    visit.cost, visit.transport, visit.context, visit.transfer?.oneWay,
  ]
  const evidence = new Map(records.flatMap((record) => record ? [[record.source, record.checkedOn] as const] : []))
  return (
    <div className="point-detail" id={`${point.id}-detail`}>
      <h3>{point.localName}</h3>
      <p>{point.detail}</p>
      <p className="visit-allow"><Clock3 size={15} aria-hidden="true" />
        <strong>Allow {formatMinutes(stopMinutes(point))}</strong>
        <span className="estimate">Estimate</span>
      </p>
      {visit.transfer && <TransferNotice transfer={visit.transfer} />}
      <dl className="visit-facts">
        <FactRow name="Activity" record={visit.activity} />
        <FactRow name="Start here" record={visit.access} />
        <FactRow name="At the stop" record={visit.duration} value={formatMinutes(visit.duration.value)} />
        <FactRow name="Walking" record={visit.walking}
          value={`${walk.minutes ? `${formatMinutes(walk.minutes)}. ` : ''}${walk.difficulty}. ${walk.route}`} />
        <FactRow name="Best season" record={visit.season} />
        <FactRow name="Opening hours" record={visit.hours} />
        <FactRow name="Cost" record={visit.cost} />
        <FactRow name="Transport" record={visit.transport} />
        <FactRow name="Local context" record={visit.context} />
      </dl>
      <GoogleVisitorReviews point={point} key={point.id} />
      <details className="visit-sources">
        <summary>Sources and checks</summary>
        <ul>
          <li><a href={thethSources[point.locationSource].url} target="_blank" rel="noreferrer">Mapped location</a></li>
          {[...evidence].map(([id, date]) => (
            <li key={id}><a href={thethSources[id].url} target="_blank" rel="noreferrer">{thethSources[id].title}</a>
              <time dateTime={date}>Checked {checked(date)}</time>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}

function DayPlan({ points, onSelect }: { points: PointOfInterest[]; onSelect: (point: PointOfInterest) => void }) {
  const transfers = [...new Set(points.flatMap(({ visit }) => visit.transfer ? [visit.transfer] : []))]
  const total = addMinutes([
    ...points.map(stopMinutes),
    ...transfers.flatMap(({ oneWay }) => [oneWay.value, oneWay.value]),
  ])
  return (
    <div className="day-plan" id="theth-day-plan">
      <div className="day-summary">
        <h3>One day in Theth</h3>
        <p className="visit-allow"><Clock3 size={15} aria-hidden="true" />
          <strong>{formatMinutes(total)}</strong><span className="estimate">Estimate</span>
        </p>
        <p>Start at the church and return to Theth after Grunas for the ride to Ndërlysaj. The estimate covers stops, walks and the return road trip. Allow extra time for lunch and waiting.</p>
      </div>
      {transfers.map((transfer) => <TransferNotice transfer={transfer} key={transfer.route.value} />)}
      <ol className="plan-stops">
        {points.map((point) => (
          <li key={point.id}>
            <button type="button" className="plan-stop" onClick={() => onSelect(point)}>
              <span><strong>{point.name}</strong><small>{formatMinutes(stopMinutes(point))} · stop and walk</small></span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

type PanelProps = {
  destination: Destination
  points: PointOfInterest[]
  activePoint: PointOfInterest | null
  showPlan: boolean
  onShowPlan: (show: boolean) => void
  onSelect: (point: PointOfInterest) => void
  onClose: () => void
}

export function ThethPanel({ destination, points, activePoint, showPlan, onShowPlan, onSelect, onClose }: PanelProps) {
  const activeCard = useRef<HTMLLIElement>(null)
  const panelHeading = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (showPlan) panelHeading.current?.closest('.sidebar')?.scrollTo({ top: 0 })
    else activeCard.current?.scrollIntoView({ block: 'start', inline: 'nearest' })
  }, [activePoint, showPlan])

  return (
    <article aria-labelledby="detail-title">
      <div className="theth-panel-header" ref={panelHeading}>
        <div className="point-heading">
          <div><p>{destination.category}</p><h2 id="detail-title">{destination.name}</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close destination"><X size={20} /></button>
        </div>
        <nav className="catalog-views" aria-label="Theth guide views">
          <button type="button" aria-pressed={!showPlan} onClick={() => onShowPlan(false)}><MapPin size={15} aria-hidden="true" /> Stops</button>
          <button type="button" aria-pressed={showPlan} onClick={() => onShowPlan(true)}><CalendarDays size={15} aria-hidden="true" /> Day plan</button>
        </nav>
      </div>
      {showPlan ? <DayPlan points={points} onSelect={onSelect} /> : (
        <ul className="point-list" aria-label="Places to visit">
          {points.map((point) => {
            const Icon = icons[point.kind]
            const expanded = activePoint?.id === point.id
            return (
              <li key={point.id} ref={expanded ? activeCard : undefined}>
                <button type="button" className="point-card" onClick={() => onSelect(point)}
                  aria-pressed={expanded} aria-expanded={expanded}
                  aria-controls={expanded ? `${point.id}-detail` : undefined}>
                  <span className="point-icon"><Icon size={18} aria-hidden="true" /></span>
                  <span><strong>{point.name}</strong><small>{point.description}</small></span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </button>
                {expanded && <StopDetails point={point} />}
              </li>
            )
          })}
        </ul>
      )}
    </article>
  )
}
