import type { DayPlan, PlanRequest, Transport } from './dayPlanner'
import type { Interest } from './thethCatalog'
import type { PlannerIntent } from './plannerIntent'

type Preference = Interest | 'food'
export type PlannerDraft = {
  calendarMode: 'month' | 'date'; date: string; month: string
  endMode: 'time' | 'duration'; departure: string; returnBy: string; duration: string
  startId: string; outsideStart: string; localOnlyFrom: string; outsideDestination: string; needsReturn: boolean
  transport: Transport; budget: string; interests: Preference[]; group: string
  maxWalk: string; maxContinuous: string
}

export const initialDraft = (startId: string): PlannerDraft => ({
  calendarMode: 'month', date: '', month: '', endMode: 'time', departure: '09:00', returnBy: '18:00', duration: '',
  startId, outsideStart: '', localOnlyFrom: '', outsideDestination: '', needsReturn: false, transport: 'car', budget: '', interests: [],
  group: '', maxWalk: '', maxContinuous: '',
})

const asMinutes = (time: string) => time.split(':').reduce((hours, minutes) => hours * 60 + Number(minutes), 0)
const optionalNumber = (value: string) => value === '' ? undefined : Number(value)
export const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

export function toPlanRequest(draft: PlannerDraft): PlanRequest | null {
  const { outsideStart, outsideDestination, needsReturn, startId, transport, group } = draft
  const month = Number(draft.calendarMode === 'date' ? draft.date.split('-')[1] : draft.month)
  const departure = asMinutes(draft.departure)
  const deadline = draft.endMode === 'time' ? asMinutes(draft.returnBy) : departure + Number(draft.duration)
  if (outsideStart || outsideDestination || needsReturn || !draft.departure || !month || !Number.isFinite(deadline)
    || deadline <= departure || deadline > 1439) return null
  return {
    startId, month, departure, deadline, transport, group, budget: optionalNumber(draft.budget),
    interests: draft.interests.filter((item): item is Interest => item !== 'food'),
    maxWalk: optionalNumber(draft.maxWalk), maxContinuous: optionalNumber(draft.maxContinuous),
  }
}

export function changedFactors(before: PlannerDraft, after: PlannerDraft) {
  return [
    (before.departure !== after.departure || before.returnBy !== after.returnBy || before.duration !== after.duration || before.endMode !== after.endMode) && 'time',
    (before.maxWalk !== after.maxWalk || before.maxContinuous !== after.maxContinuous) && 'walking',
    before.transport !== after.transport && 'transport',
    before.budget !== after.budget && 'cost',
    (before.month !== after.month || before.date !== after.date || before.calendarMode !== after.calendarMode) && 'season',
    before.startId !== after.startId && 'start',
    before.interests !== after.interests && 'interests',
    before.group !== after.group && 'group',
  ].filter(Boolean)
}

export function applyIntent(draft: PlannerDraft, intent: PlannerIntent, plan: DayPlan | null, adjusting: boolean) {
  const next = { ...draft }
  const notes: string[] = []
  const changes: string[] = []
  function update<K extends keyof PlannerDraft>(key: K, value: PlannerDraft[K], display?: string) {
    if (next[key] === value) return
    next[key] = value
    if (display) changes.push(display)
  }

  if (intent.date) {
    update('date', intent.date, `Travel date ${intent.date}`)
    update('calendarMode', 'date')
  } else if (intent.month !== null) {
    const monthName = new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2024, intent.month - 1, 1))
    update('month', String(intent.month), `Travel month ${monthName}`)
    update('calendarMode', 'month')
  }
  if (intent.departure) update('departure', intent.departure, `Departure ${intent.departure}`)
  if (intent.ambiguousReturn) {
    update('endMode', 'time')
    update('returnBy', '')
    update('needsReturn', true, 'Return time needs confirmation')
    if (intent.duration !== null) update('duration', String(intent.duration))
  } else if (intent.returnBy || intent.duration !== null) {
    update('needsReturn', false)
    if (intent.returnBy) update('returnBy', intent.returnBy, `Return by ${intent.returnBy}`)
    if (intent.duration !== null) update('duration', String(intent.duration), `${intent.duration} min available`)
    const useDuration = intent.duration !== null && (!intent.returnBy || asMinutes(next.departure) + intent.duration <= asMinutes(intent.returnBy))
    if (intent.returnBy && intent.duration !== null) notes.push('Using the earlier of the two time limits.')
    update('endMode', useDuration ? 'duration' : 'time', useDuration ? 'Using time available' : 'Using latest return')
  }
  if (intent.startId) {
    update('startId', intent.startId, 'Local starting point updated')
    update('outsideStart', '')
  } else if (intent.outsideStart) {
    update('outsideStart', intent.outsideStart, `Starting from ${intent.outsideStart}`)
    update('localOnlyFrom', '')
  }
  if (intent.outsideDestination) update('outsideDestination', intent.outsideDestination, `Destination ${intent.outsideDestination}`)

  if (intent.transport === 'no-car' && draft.transport === 'car') {
    update('transport', 'public', 'Public shuttle and walking')
    notes.push('Assumed public shuttle and walking for “no car”. Choose walking only if you prefer.')
  } else if (intent.transport && intent.transport !== 'no-car') {
    update('transport', intent.transport, { car: 'Car and walking', walk: 'Walking only', public: 'Public shuttle and walking' }[intent.transport])
  }
  if (intent.budget !== null) update('budget', String(intent.budget), `Budget ${intent.budget} ALL per person`)
  if (intent.interests) {
    const preferences = [...new Set(intent.interests)]
    if (preferences.length !== draft.interests.length || preferences.some((item) => !draft.interests.includes(item))) {
      update('interests', preferences, preferences.length ? `Interests: ${preferences.join(', ')}` : 'Interests cleared')
    }
  }
  if (intent.group) update('group', intent.group, 'Age group updated')
  if (intent.maxWalk !== null) update('maxWalk', String(intent.maxWalk), `Total walking up to ${intent.maxWalk} min`)
  if (intent.maxContinuous !== null) update('maxContinuous', String(intent.maxContinuous), `Walking without a break up to ${intent.maxContinuous} min`)
  if (intent.lessWalking && intent.maxWalk === null && intent.maxContinuous === null) {
    const baseline = Math.min(optionalNumber(draft.maxWalk) ?? Infinity, plan?.walking ?? Infinity)
    const limit = Number.isFinite(baseline) ? Math.floor(baseline * 0.75) : 30
    update('maxWalk', String(limit), `Total walking up to ${limit} min`)
    notes.push(`Interpreted “less walking” as a ${limit} min total walking cap. You can edit it.`)
  }
  if (!adjusting) {
    if (!intent.departure) notes.push(`Departure assumption: ${next.departure || 'choose a time'}.`)
    if (!intent.returnBy && !intent.ambiguousReturn && intent.duration === null && next.endMode === 'time' && next.returnBy) notes.push(`Return assumption: ${next.returnBy}.`)
    if (!intent.transport) notes.push(`Transport assumption: ${{ car: 'car and walking', walk: 'walking only', public: 'public shuttle and walking' }[next.transport]}.`)
  }
  return { next, changes, notes }
}
