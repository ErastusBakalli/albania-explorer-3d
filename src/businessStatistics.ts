import tourism from './data/instat-tourism-monthly.csv?raw'
import accommodation from './data/official-accommodation-monthly.csv?raw'
import originalTourism from './data/tourism_monthly.csv?raw'
import originalAccommodation from './data/accommodation_monthly.csv?raw'

export const metrics = {
  entries: { label: 'Foreign citizen entries', unit: 'border entries', detail: 'Border crossings reported by citizenship. A repeat crossing is counted again.' },
  visitors: { label: 'Non-resident guests', unit: 'guest arrivals', detail: 'Arrivals of non-residents at surveyed accommodation establishments.' },
  nights: { label: 'Non-resident overnight stays', unit: 'nights', detail: 'Nights spent by non-residents at surveyed accommodation establishments.' },
} as const

export const regions = { Albania: 'Albania', North: 'Northern region', Centre: 'Central region', South: 'Southern region' } as const
export type Metric = keyof typeof metrics
export type Region = keyof typeof regions
export type Observation = { month: string; metric: Metric; region: Region; value: number; published?: string; source: string; snapshot?: string }
export const sourcesChecked = '2026-12-11'
const instatTables = 'https://www.instat.gov.al/en/themes/industry-trade-and-services/tourism-statistics/#figures'
const months = /^\d{4}-(0[1-9]|1[0-2])$/

function readSnapshot(csv: string): Observation[] {
  const [header, ...lines] = csv.trim().split(/\r?\n/)
  if (header !== 'month,metric,region,value,published,source') throw new Error('Unexpected INSTAT snapshot columns')
  const rows = new Map<string, Observation>()
  for (const line of lines) {
    const [month, metric, region, value, published, source] = line.split(',')
    if (!months.test(month) || !Object.hasOwn(metrics, metric) || !Object.hasOwn(regions, region)
      || !/^\d+$/.test(value) || !/^\d{4}-\d{2}-\d{2}$/.test(published)
      || !/^https:\/\/((www\.)?instat\.gov\.al\/|ec\.europa\.eu\/eurostat\/)/.test(source)) throw new Error('Invalid official observation: ' + line)
    const key = [month, metric, region].join('/')
    if (rows.has(key)) throw new Error('Duplicate INSTAT observation: ' + key)
    rows.set(key, { month, metric: metric as Metric, region: region as Region, value: Number(value), published, source })
  }
  return [...rows.values()]
}
function readOriginal(csv: string, metric: 'entries' | 'visitors'): Observation[] {
  const [header, ...lines] = csv.trim().split(/\r?\n/)
  const arrivals = metric === 'entries'
  const snapshot = arrivals ? 'tourism_monthly.csv' : 'accommodation_monthly.csv'
  const expected = arrivals ? 'date,year,month,total_arrivals' : 'date,total_visitors,resident_visitors,non_resident_visitors'
  if (header !== expected) throw new Error('Unexpected columns in ' + snapshot)
  const seen = new Set<string>()
  return lines.map((line) => {
    const [date, first, second, value] = line.split(',')
    const month = date.slice(0, 7)
    if (!months.test(month) || date !== month + '-01' || seen.has(month) || ![first, second, value].every((field) => /^\d+$/.test(field))
      || (arrivals ? Number(first) !== Number(month.slice(0, 4)) || Number(second) !== Number(month.slice(5))
        : Number(first) !== Number(second) + Number(value))) throw new Error('Invalid row in ' + snapshot + ': ' + line)
    seen.add(month)
    return { month, metric, region: 'Albania', value: Number(value), source: instatTables, snapshot }
  })
}

const observationKey = ({ month, metric, region }: Observation) => [month, metric, region].join('/')
const combined = new Map([...readOriginal(originalTourism, 'entries'), ...readOriginal(originalAccommodation, 'visitors')]
  .map((row) => [observationKey(row), row]))
for (const row of [...readSnapshot(tourism), ...readSnapshot(accommodation)]) {
  const key = observationKey(row)
  const existing = combined.get(key)
  combined.set(key, existing?.value === row.value ? { ...row, snapshot: existing.snapshot } : row)
}
export const observations = [...combined.values()]
export const observationProvider = (row: Observation) => row.source.includes('ec.europa.eu/') ? 'Eurostat' : 'INSTAT'

export function officialSeries(metric: Metric, region: Region) {
  return observations.filter((row) => row.metric === metric && row.region === region)
    .sort((a, b) => a.month.localeCompare(b.month))
}
