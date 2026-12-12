export const interests = ['heritage', 'nature', 'hiking', 'photography', 'food'] as const
export const startIds = ['theth-church', 'nderlysaj-trailhead'] as const
export const transportChoices = ['car', 'walk', 'public', 'no-car'] as const
export const groups = ['family', 'adult', 'older'] as const
export const intentLimit = 1200

export type PlannerIntent = {
  date: string | null
  month: number | null
  departure: string | null
  returnBy: string | null
  duration: number | null
  ambiguousReturn: boolean
  startId: typeof startIds[number] | null
  outsideStart: string | null
  outsideDestination: string | null
  transport: typeof transportChoices[number] | null
  budget: number | null
  interests: typeof interests[number][] | null
  group: typeof groups[number] | null
  maxWalk: number | null
  maxContinuous: number | null
  lessWalking: boolean
}

const nullable = (schema: object) => ({ anyOf: [schema, { type: 'null' }] })
const text = nullable({ type: 'string' })
const integer = nullable({ type: 'integer' })
const choice = (values: readonly string[]) => nullable({ type: 'string', enum: values })
const properties = {
  date: text, month: integer, departure: text, returnBy: text, duration: integer,
  ambiguousReturn: { type: 'boolean' }, startId: choice(startIds), outsideStart: text, outsideDestination: text,
  transport: choice(transportChoices), budget: integer, interests: nullable({ type: 'array', items: { type: 'string', enum: interests } }),
  group: choice(groups), maxWalk: integer, maxContinuous: integer, lessWalking: { type: 'boolean' },
}

export const intentSchema = { type: 'object', additionalProperties: false, required: Object.keys(properties), properties }

const nullableCheck = (value: unknown, check: (value: unknown) => boolean) => value === null || check(value)
const numberIn = (min: number, max: number) => (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
const inList = (list: readonly string[]) => (value: unknown) => typeof value === 'string' && list.includes(value)
const timeValid = (value: unknown) => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
const dateValid = (value: unknown) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(time.getTime()) && time.toISOString().slice(0, 10) === value
}
const placeValid = (value: unknown) => typeof value === 'string' && value.trim().length > 0 && value.length <= 100

export function parseIntent(input: unknown): PlannerIntent | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const fields = input as Record<string, unknown>
  if (Object.keys(fields).length !== intentSchema.required.length || !intentSchema.required.every((key) => Object.hasOwn(fields, key))) return null
  const allowedInterests = (value: unknown) => Array.isArray(value) && value.length <= interests.length && value.every(inList(interests))
  const supported = nullableCheck(fields.date, dateValid) && nullableCheck(fields.month, numberIn(1, 12))
    && nullableCheck(fields.departure, timeValid) && nullableCheck(fields.returnBy, timeValid) && nullableCheck(fields.duration, numberIn(1, 1439))
    && typeof fields.ambiguousReturn === 'boolean' && typeof fields.lessWalking === 'boolean'
    && nullableCheck(fields.startId, inList(startIds)) && nullableCheck(fields.outsideStart, placeValid) && nullableCheck(fields.outsideDestination, placeValid)
    && nullableCheck(fields.transport, inList(transportChoices)) && nullableCheck(fields.budget, numberIn(0, 10000000))
    && nullableCheck(fields.interests, allowedInterests) && nullableCheck(fields.group, inList(groups))
    && nullableCheck(fields.maxWalk, numberIn(0, 1439)) && nullableCheck(fields.maxContinuous, numberIn(0, 1439))
  return supported ? input as PlannerIntent : null
}
