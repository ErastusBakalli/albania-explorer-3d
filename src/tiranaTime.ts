import type { Schedule, TiranaPlace } from './tiranaCatalog'

const zone = 'Europe/Tirane'
const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const eveningFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })
const nightEnd = 4 * 60
const nightStart = 18 * 60

export function tiranaTime(now: Date) {
  const parts = clockFormat.formatToParts(now)
  const part = (name: string) => Number(parts.find(({ type }) => type === name)?.value)
  const localDay = new Date(Date.UTC(part('year'), part('month') - 1, part('day')))
  const minute = part('hour') * 60 + part('minute')
  const evening = new Date(localDay)
  if (minute < nightEnd) evening.setUTCDate(evening.getUTCDate() - 1)
  return { date: localDay.toISOString().slice(0, 10), day: localDay.getUTCDay(), minute, eveningDay: evening.getUTCDay(), eveningDate: evening.toISOString().slice(0, 10), eveningLabel: eveningFormat.format(evening) }
}

export type TiranaTime = ReturnType<typeof tiranaTime>

export function openNow(hours: Schedule | undefined, time: TiranaTime) {
  return hours?.some(({ days, opens, closes }) => (
    days.includes(time.day) && time.minute >= opens && time.minute < closes
  ) || (
    days.includes((time.day + 6) % 7) && time.minute + 1440 < closes
  )) ?? false
}

export function eveningEvent(place: TiranaPlace, time: TiranaTime) {
  return place.events?.find(({ date }) => date === time.eveningDate)
}

export function overlapsTonight(hours: Schedule | undefined, time: TiranaTime) {
  return hours?.some(({ days, opens, closes }) =>
    (days.includes(time.eveningDay) && opens < 1440 + nightEnd && closes > nightStart)
    || (days.includes((time.eveningDay + 1) % 7) && opens < nightEnd && closes > 0),
  ) ?? false
}

