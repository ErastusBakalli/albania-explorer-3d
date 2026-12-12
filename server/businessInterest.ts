import { appendFile, mkdir, readFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { aggregateInterest, interestDestinations, interestMonth, type InterestEvent } from '../src/businessInterest.ts'
import { tiranaPlaces } from '../src/tiranaCatalog.ts'
import { ages } from '../src/tiranaProfile.ts'

const validId = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)

async function readEvent(req: IncomingMessage): Promise<InterestEvent | null> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    const bytes = Buffer.from(chunk)
    size += bytes.length
    if (size > 1024) return null
    chunks.push(bytes)
  }
  const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  if (!value || typeof value !== 'object') return null
  const { id, journey, action, destination, place, age } = value as Record<string, unknown>
  if (!validId(id) || !validId(journey) || typeof destination !== 'string' || !Object.hasOwn(interestDestinations, destination)) return null
  const month = interestMonth()
  if (action === 'search') return { id, journey, action, destination: destination as InterestEvent['destination'], category: 'destination', month }
  const venue = destination === 'tirana' && action === 'add' ? tiranaPlaces.find((entry) => entry.id === place) : undefined
  if (!venue) return null
  const declaredAge = typeof age === 'string' ? ages.find((band) => band === age) : undefined
  return { id, journey, action: 'add', destination: 'tirana', category: venue.category, month, age: declaredAge }
}

export function businessInterest(): Plugin {
  const dir = resolve(process.env.BUSINESS_INTEREST_DIRECTORY || '.business-interest')
  const file = resolve(dir, 'events.ndjson')
  async function handler(req: IncomingMessage, res: ServerResponse) {
    const send = (code: number, body: object) => {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(body))
    }
    if (req.method === 'POST') {
      if (!req.headers['content-type']?.startsWith('application/json') || req.headers['sec-fetch-site'] === 'cross-site') return send(400, { error: 'request' })
      let event
      try { event = await readEvent(req) } catch { return send(400, { error: 'request' }) }
      if (!event) return send(400, { error: 'request' })
      try {
        await mkdir(dir, { recursive: true })
        await appendFile(file, JSON.stringify(event) + '\n', { encoding: 'utf8', mode: 0o600 })
        return send(202, { accepted: true })
      } catch { return send(503, { error: 'unavailable' }) }
    }
    if (req.method !== 'GET') return send(405, { error: 'method' })
    try {
      const contents = await readFile(file, 'utf8')
      const events = contents.split('\n').flatMap((line) => {
        if (!line) return []
        try { return [JSON.parse(line) as InterestEvent] } catch { return [] }
      })
      return send(200, { rows: aggregateInterest(events) })
    } catch (error) {
      return (error as NodeJS.ErrnoException).code === 'ENOENT'
        ? send(200, { rows: [] }) : send(503, { error: 'unavailable' })
    }
  }
  return {
    name: 'business-interest',
    configureServer(server) { server.middlewares.use('/api/business-interest', handler) },
    configurePreviewServer(server) { server.middlewares.use('/api/business-interest', handler) },
  }
}
