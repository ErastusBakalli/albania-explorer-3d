import { cloneElement, useEffect, useRef, useState, type FormEvent, type ReactElement } from 'react'
import { ArrowUpRight, CalendarDays, X } from 'lucide-react'
import type { Destination } from './destinations'
import { getPlanStarts, planDay, routeGeometry, transportLabels, type DayPlan, type Transport } from './dayPlanner'
import type { PointOfInterest } from './thethCatalog'
import { intentLimit, parseIntent } from './plannerIntent'
import { applyIntent, changedFactors, clock, initialDraft, toPlanRequest, type PlannerDraft } from './plannerDraft'
import routes from './thethRoutes.json'
import { TripPreview } from './TripPreview'
import grunasTrail from './grunasTrail.json'

const interests = { heritage: 'Heritage', nature: 'Nature', hiking: 'Hiking', photography: 'Photography', food: 'Local food' } as const
const months = Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2024, index, 1)))
const duration = (minutes: number) => [Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)} h` : '', minutes % 60 || !minutes ? `${minutes % 60} min` : ''].filter(Boolean).join(' ')

function Field({ name, label, children }: { name: string; label: string; children: ReactElement<{ id: string; name: string }> }) {
  const id = `planner-${name}`
  return <div><label htmlFor={id}>{label}</label>{cloneElement(children, { id, name })}</div>
}

type Props = {
  destination: Destination
  currentPlan: DayPlan | null
  seedDraft?: PlannerDraft
  seedResult?: ReturnType<typeof planDay> | null
  onClose: () => void
  onPlan: (plan: DayPlan | null) => void
}

export function DayPlannerPanel({ destination, currentPlan, seedDraft, seedResult, onClose, onPlan }: Props) {
  const points = destination.pointsOfInterest ?? []
  const starts = getPlanStarts(points)
  const [draft, setDraft] = useState(() => seedDraft ?? initialDraft(starts[0].id))
  const draftRef = useRef(draft)
  const [result, setResult] = useState<ReturnType<typeof planDay> | null>(seedResult ?? null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [previewVersion, setPreviewVersion] = useState(0)
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null)
  const [aiError, setAiError] = useState('')
  const [busy, setBusy] = useState(false)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [notes, setNotes] = useState<string[]>([])
  const [changeNote, setChangeNote] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  const request = useRef<AbortController | null>(null)
  const resultsTop = useRef<HTMLElement>(null)
  const formTop = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (result && !result.plans.length) resultsTop.current?.scrollIntoView({ block: 'start' })
  }, [result])

  useEffect(() => {
    if (editing) formTop.current?.closest('.sidebar')?.scrollTo({ top: 0 })
  }, [editing])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/planner-intent', { signal: controller.signal })
      .then(async (response) => response.ok && (await response.json()).available === true)
      .then(setAiAvailable)
      .catch(() => { if (!controller.signal.aborted) setAiAvailable(false) })
    return () => { controller.abort(); request.current?.abort() }
  }, [])

  function updateDraft(next: PlannerDraft) {
    draftRef.current = next
    setDraft(next)
  }

  function field<K extends keyof PlannerDraft>(key: K, value: PlannerDraft[K]) {
    updateDraft({ ...draftRef.current, [key]: value })
  }

  function build(next: PlannerDraft) {
    const inputs = toPlanRequest(next)
    if (!inputs) {
      setError(next.outsideStart || next.outsideDestination || next.needsReturn
        ? 'Resolve the highlighted trip details to calculate a plan.'
        : 'Choose a travel date or month and a return time after departure on the same day.')
      return null
    }
    setError('')
    const planned = planDay(points, inputs)
    setResult(planned)
    onPlan(planned.plans[0] ?? null)
    if (planned.plans.length) {
      setEditing(false)
      setPreviewVersion((version) => version + 1)
    }
    return planned
  }

  if (result && currentPlan && !editing) return (
    <TripPreview key={previewVersion} plan={currentPlan} onClose={onClose} onEdit={() => setEditing(true)}
      extras={<>
        {changeNote && <p className="plan-warning" role="status">{changeNote}</p>}
        {aiSummary && <p className="planner-note">{aiSummary}</p>}
        {draft.localOnlyFrom && <p className="planner-note">Local plan only. Travel between {draft.localOnlyFrom} and Theth is excluded.</p>}
        {draft.interests.includes('food') && <p className="planner-note">Local food stops are unavailable in this catalogue.</p>}
        {currentPlan.publicReturn && <p className="plan-warning"><strong>Public return requires confirmation.</strong> Confirm both pickups and fares in advance.</p>}
      </>}
      options={result.plans.length > 1 && <details><summary>Other itinerary options</summary>
        <div className="plan-options" aria-label="Itinerary options">{result.plans.map((plan, index) => (
          <button type="button" key={index} aria-pressed={plan === currentPlan} onClick={() => {
            onPlan(plan)
            setPreviewVersion((version) => version + 1)
          }}>{index === 0 ? 'Suggested' : `Option ${index + 1}`} · {plan.stops.length} {plan.stops.length === 1 ? 'stop' : 'stops'}</button>
        ))}</div>
      </details>}
      schedule={(select, activeId) => <PlanTimeline plan={currentPlan} activeId={activeId} onSelect={(point) => select(point.id)} />}
    />
  )

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    request.current?.abort()
    setBusy(false)
    setChangeNote('')
    setAiSummary('')
    build(draftRef.current)
  }

  async function explainChange(previousStops: number, stops: number, factors: ReturnType<typeof changedFactors>, signal: AbortSignal) {
    try {
      const response = await fetch('/api/planner-intent', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
        body: JSON.stringify({ mode: 'explain', previousStops, stops, factors }),
      })
      if (!response.ok) return
      const { summary } = await response.json()
      if (!signal.aborted && typeof summary === 'string') setAiSummary(summary)
    } catch {
      // The local change summary is already available.
    }
  }

  async function interpret(message: string, adjusting: boolean) {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setAiError('')
    try {
      const response = await fetch('/api/planner-intent', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ message, mode: adjusting ? 'adjust' : 'initial' }),
      })
      if (!response.ok) throw new Error('AI unavailable')
      const intent = parseIntent((await response.json()).intent)
      if (!intent) throw new Error('Invalid AI response')
      if (controller.signal.aborted) return
      const before = draftRef.current
      const { next, changes, notes: assumptions } = applyIntent(before, intent, currentPlan, adjusting)
      updateDraft(next)
      setNotes(assumptions)
      setError('')
      setAiSummary('')
      if (!adjusting) {
        setChangeNote('')
        formTop.current?.scrollIntoView({ block: 'start' })
      } else if (changes.length) {
        const revised = build(next)
        const previousCount = currentPlan?.stops.length ?? 0
        const newCount = revised?.plans[0]?.stops.length ?? 0
        setChangeNote(`${changes.join(' · ')}. ${assumptions.length ? `${assumptions.join(' ')} ` : ''}${revised
          ? newCount ? `Recalculated for the new limits (${previousCount} → ${newCount} stops).` : 'No round trip fits the updated limits.'
          : 'Complete the highlighted fields to apply this change.'}`)
        if (revised) {
          setAdjustOpen(false)
          void explainChange(previousCount, newCount, changedFactors(before, next), controller.signal)
        }
        else formTop.current?.scrollIntoView({ block: 'start' })
      } else {
        setChangeNote('No plan settings changed. Try a specific request or edit the form.')
      }
    } catch {
      if (!controller.signal.aborted) setAiError('The assistant could not read that request. You can still edit the form and rebuild your plan.')
    } finally {
      if (request.current === controller) setBusy(false)
    }
  }

  return (
    <article className="planner" aria-labelledby="planner-title">
      <header className="planner-header">
        <div><span className="planner-kicker"><CalendarDays size={15} aria-hidden="true" /> Day planner</span><h2 id="planner-title">{editing ? 'Edit plan' : 'Plan my day'}</h2></div>
        <button type="button" className="icon-button" aria-label="Close planner" onClick={onClose}><X size={20} /></button>
      </header>
      {editing && currentPlan && <div className="planner-edit-actions">
        <button type="button" className="adjust-plan" onClick={() => setEditing(false)}>Back to preview</button>
        {aiAvailable && <button type="button" className="adjust-plan" aria-expanded={adjustOpen} onClick={() => { setAiError(''); setAdjustOpen(!adjustOpen) }}>Adjust plan</button>}
        {aiAvailable && adjustOpen && <>
          <TripMessage label="What should change?" placeholder="Only 2 hours, less walking, or no car" action="Apply change" busy={busy} onSend={(message) => interpret(message, true)} />
          {aiError && <p role="alert" className="plan-warning">{aiError}</p>}
        </>}
      </div>}
      <div className="planner-ai">
        {aiAvailable ? <TripMessage label="Describe your trip" placeholder="English or Albanian" action="Read trip details" busy={busy}
          onSend={(message) => interpret(message, false)} />
          : <p className="planner-note">{aiAvailable === null ? 'Checking assistant availability…' : 'AI assistant unavailable. Use the manual planner below.'}</p>}
        {!adjustOpen && aiError && <p role="alert" className="plan-warning">{aiError}</p>}
      </div>
      <form ref={formTop} className="planner-form" onSubmit={submit}>
        {notes.length > 0 && <ul className="plan-warning ai-notes">{notes.map((note) => <li key={note}>{note}</li>)}</ul>}
        {draft.outsideDestination && <p className="plan-warning">You requested {draft.outsideDestination}. The planner covers Theth.{' '}
          <button type="button" onClick={() => field('outsideDestination', '')}>Use Theth</button></p>}
        {draft.outsideStart && <p className="plan-warning">You’re starting in {draft.outsideStart}. Travel to and from Theth is outside this itinerary.{' '}
          <button type="button" onClick={() => updateDraft({ ...draftRef.current, localOnlyFrom: draft.outsideStart, outsideStart: '' })}>Plan the local part only</button></p>}
        {draft.localOnlyFrom && <p className="planner-note">Local plan only. Allow separate travel time and costs for {draft.localOnlyFrom} ↔ Theth.</p>}
        {draft.needsReturn && <p className="plan-warning">What time do you need to be back? Enter a latest return time or switch to time available.</p>}
        <div className="planner-fields">
          <Field name="destination" label="Destination"><select defaultValue={destination.id}><option value={destination.id}>{destination.name}</option></select></Field>
          <Field name="start" label="Starting point"><select value={draft.startId} onChange={(event) => field('startId', event.target.value)}>{starts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></Field>
          <Field name="calendar" label="Plan by"><select value={draft.calendarMode} onChange={(event) => field('calendarMode', event.target.value as PlannerDraft['calendarMode'])}><option value="month">Month</option><option value="date">Exact date</option></select></Field>
          {draft.calendarMode === 'date' ? <Field name="date" label="Travel date"><input type="date" value={draft.date} onChange={(event) => field('date', event.target.value)} required /></Field> : (
            <Field name="month" label="Travel month"><select value={draft.month} onChange={(event) => field('month', event.target.value)} required><option value="" disabled>Select a month</option>
              {months.map((month, index) => <option value={index + 1} key={month}>{month}</option>)}</select></Field>
          )}
          <Field name="departure" label="Departure time"><input type="time" value={draft.departure} onChange={(event) => field('departure', event.target.value)} required /></Field>
          <Field name="end-mode" label="Time limit type"><select value={draft.endMode} onChange={(event) => updateDraft({ ...draftRef.current, endMode: event.target.value as PlannerDraft['endMode'], needsReturn: false })}><option value="time">Latest return</option><option value="duration">Time available</option></select></Field>
          {draft.endMode === 'time' ? <Field key="return" name="return" label="Latest return time"><input type="time" value={draft.returnBy} onChange={(event) => updateDraft({ ...draftRef.current, returnBy: event.target.value, needsReturn: false })} required /></Field>
            : <Field key="duration" name="duration" label="Time available (min)"><input type="number" value={draft.duration} onChange={(event) => field('duration', event.target.value)} min="1" max="1439" placeholder="e.g. 90" required /></Field>}
          <Field name="transport" label="Transport"><select value={draft.transport} onChange={(event) => field('transport', event.target.value as Transport)}><option value="car">Car and walking</option><option value="walk">Walking only</option><option value="public">Public shuttle and walking</option></select></Field>
        </div>
        <details className="planner-advanced" open={editing || undefined}><summary>Advanced preferences</summary>
        <div className="planner-fields">
          <Field name="budget" label="Budget per person (ALL)"><input type="number" min="0" value={draft.budget} onChange={(event) => field('budget', event.target.value)} placeholder="Optional" /></Field>
          <Field name="group" label="Age group (optional)"><select value={draft.group} onChange={(event) => field('group', event.target.value)}><option value="">Any / prefer not to say</option><option value="family">Group with children</option><option value="adult">Adults</option><option value="older">Older adults</option></select></Field>
          <Field name="walk" label="Total walking limit (min)"><input type="number" min="0" max="1439" value={draft.maxWalk} onChange={(event) => field('maxWalk', event.target.value)} placeholder="No limit" /></Field>
          <Field name="continuous" label="Walking without a break (min)"><input type="number" min="0" max="1439" value={draft.maxContinuous} onChange={(event) => field('maxContinuous', event.target.value)} placeholder="No limit" /></Field>
        </div>
        <fieldset className="planner-interests"><legend>Interests</legend>
          {(Object.keys(interests) as (keyof typeof interests)[]).map((key) => <label key={key}><input type="checkbox" name="interest" value={key}
            checked={draft.interests.includes(key)} onChange={(event) => field('interests', event.target.checked ? [...draft.interests, key] : draft.interests.filter((item) => item !== key))} /> {interests[key]}</label>)}
        </fieldset>
        {draft.interests.includes('food') && <p className="planner-note" role="status">Local food is saved as an interest. There are no verified food stops in the current catalogue.</p>}
        </details>
        <button type="submit" className="generate-plan">Build my plan <ArrowUpRight size={16} aria-hidden="true" /></button>
        {error && <p role="alert" className="plan-warning">{error}</p>}
      </form>
      {result && !result.plans.length && <section ref={resultsTop} className="planner-result" aria-labelledby="itinerary-title">
        <h3 id="itinerary-title">Your itinerary</h3>
        {changeNote && <p className="plan-warning" role="status">{changeNote}</p>}
        <div role="status" className="plan-warning">
          <strong>No round trip fits these limits.</strong>
          <ul>{result.singleStopBlockers.map(([name, reason]) => <li key={name}>{name} · {reason}</li>)}</ul>
        </div>
        {result.outsideSeason.length > 0 && <p className="planner-note">Outside the documented visit season: {result.outsideSeason.join(', ')}.</p>}
      </section>}
    </article>
  )
}

function TripMessage({ label, placeholder, action, busy, onSend }: {
  label: string; placeholder: string; action: string; busy: boolean; onSend: (message: string) => void
}) {
  const [text, setText] = useState('')
  return <form className="trip-message" onSubmit={(event) => { event.preventDefault(); if (text.trim() && !busy) onSend(text.trim()) }}>
    <label>{label}<textarea value={text} onChange={(event) => setText(event.target.value)} placeholder={placeholder} maxLength={intentLimit} rows={2} required /></label>
    <button type="submit" disabled={busy || !text.trim()}>{busy ? 'Reading…' : action}</button>
  </form>
}

function PlanTimeline({ plan, activeId, onSelect }: { plan: DayPlan; activeId: string; onSelect: (point: PointOfInterest) => void }) {
  return (
    <>
      <p className="plan-totals" role="status">Estimated return <strong>{clock(plan.arrival)}</strong> · {duration(plan.arrival - plan.departure)}<br />
        Walking <strong>{duration(plan.walking)}</strong> total · <strong>{duration(plan.longestWalk)}</strong> longest without a stop<br />
        Known costs <strong>{plan.knownCost} ALL per person</strong>
      </p>
      {plan.unknownCosts.length > 0 && <p className="plan-warning">Unconfirmed costs · {plan.unknownCosts.join(', ')}. Check these before relying on the budget.</p>}
      {plan.publicReturn && <p className="plan-warning"><strong>Public return requires confirmation.</strong> Confirm both pickups and fares in advance. Times show estimated riding time and omit unconfirmed waiting.</p>}
      <p className="planner-note">Walking totals cover travel between stops. Visits count as breaks. Times use local Albanian time.</p>
      {plan.steps.some((step) => step.kind === 'travel' && routeGeometry(step)) && <div className="route-legend" aria-label="Route legend"><span className="road-key">Drive</span><span className="walk-key">Walk</span></div>}
      <ol className="plan-timeline">
        <li className="travel-row"><time>{clock(plan.departure)}</time><div><strong>Start</strong><small>{plan.start.name}</small></div></li>
        {plan.steps.map((step, index) => (
          <li key={index} className={step.kind === 'visit' ? 'visit-step' : 'travel-row'}>
            <time>{clock(step.start)}–{clock(step.end)}</time>
            {step.kind === 'visit' ? <button type="button" className="timeline-stop" aria-pressed={activeId === step.point.id} onClick={() => onSelect(step.point)}>
              <span className="itinerary-number">{step.number}</span><span><strong>{step.point.name}</strong><small>{duration(step.end - step.start)} visit · {step.point.description}</small>
                <small>{step.point.detail}</small>{step.point.planning.access === 'confirm' && <small className="unconfirmed">Access or hours: Unconfirmed</small>}</span>
            </button> : step.kind === 'travel' ? <div>
              <strong>{transportLabels[step.mode]} · {duration(step.minutes)}</strong><small>{step.from.name} → {step.to.name}</small>
              <small className={routeGeometry(step) ? undefined : 'unconfirmed'}>{routeGeometry(step) ? 'Route mapped' : step.mode === 'public' ? 'Timetable unconfirmed · no route line' : 'Route geometry unavailable · points only'}</small>
            </div> : <div><strong>Wait for opening</strong><small>{step.point.name}</small></div>}
          </li>
        ))}
        <li className="travel-row"><time>{clock(plan.arrival)}</time><div><strong>Return</strong><small>{plan.start.name}</small></div></li>
      </ol>
      {plan.steps.some((step) => step.kind === 'travel' && step.geometryKey === 'grunas') && <p className="planner-note">Grunas path assembled from the mapped pedestrian ways of <a href={grunasTrail.source} target="_blank" rel="noreferrer">OpenStreetMap contributors</a> · checked <time dateTime={grunasTrail.checkedOn}>{grunasTrail.checkedOn}</time>.</p>}
      <p className="planner-note">Mapped segments from <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noreferrer">OSRM / FOSSGIS</a> and <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a> · checked <time dateTime={routes.checkedOn}>{routes.checkedOn}</time> · <a href="https://www.openstreetmap.org/fixthemap#map=14/42.379/19.778" target="_blank" rel="noreferrer">Fix the map</a></p>
    </>
  )
}
