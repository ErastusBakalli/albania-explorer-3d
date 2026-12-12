import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Check, Compass, MapPin, Plus, Sparkles } from 'lucide-react'
import { destinations } from './destinations'
import { tiranaPlaces, type TiranaPlace } from './tiranaCatalog'
import { tiranaGalleryPhotos } from './tiranaGalleryPhotos'
import { destinationHref, placeHref, tiranaImage } from './tiranaLinks'
import { resolveProfile } from './tiranaPlanning'
import type { Profile } from './tiranaProfile'
import type { TiranaTime } from './tiranaTime'
import { applyTouristIntent, interpretTouristMessage, normalizeTouristText, touristPicks } from './touristIntent'
import './TouristAssistant.css'

const prompts = [
  'We are 4 friends. Paintball, Albanian food and a rooftop tonight. We’ll take a taxi.',
  'Jemi 3 veta me fëmijë. Duam aktivitete brenda dhe ushqim shqiptar. Kemi vetëm 2 orë.',
  'A quiet day with history and local food, up to 20 minutes walking, back by 20:00.',
]

type Result = ReturnType<typeof touristPicks> & {
  profile: Profile
  mode: 'model' | 'local'
  notices: string[]
}

export function TouristAssistant({ profile, time, saved, onSave, onOpen, onApply, onBuild, editing = false }: {
  profile: Profile
  time: TiranaTime
  saved: string[]
  onSave: (id: string) => void
  onOpen: (event: React.MouseEvent<HTMLAnchorElement>, place: TiranaPlace) => void
  onApply: (profile: Profile) => void
  onBuild: (profile: Profile, preferred: string[]) => void
  editing?: boolean
}) {
  const id = useId()
  const field = useRef<HTMLTextAreaElement>(null)
  const [message, setMessage] = useState('')
  const [conversation, setConversation] = useState<Profile>()
  const [priorRequest, setPriorRequest] = useState<ReturnType<typeof interpretTouristMessage>>()
  const [priorQuery, setPriorQuery] = useState('')
  const [result, setResult] = useState<Result>()
  const [other, setOther] = useState<(typeof destinations)[number]>()
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [applied, setApplied] = useState(false)
  useEffect(() => {
    if (!editing) field.current?.focus()
  }, [editing])

  async function ask() {
    const value = message.trim()
    if (loading || !value) return
    setApplied(false)
    setFeedback('')
    const text = normalizeTouristText(value)
    const words = text.split(/[^a-z0-9]+/)
    const outside = words.some((word) => word === 'tirana' || word === 'tirane') ? undefined
      : destinations.find((destination) => destination.id !== 'tirana' && words.includes(normalizeTouristText(destination.name)))
    if (outside) {
      setOther(outside)
      setResult(undefined)
      return
    }
    setOther(undefined)
    setLoading(true)
    const current = interpretTouristMessage(value, time)
    const request = {
      ...current,
      ambiguousReturn: current.ambiguousReturn || Boolean(priorRequest?.ambiguousReturn && !current.patch.end && !current.duration),
      requested: current.requested.length ? current.requested : priorRequest?.requested ?? [],
    }
    let mode: Result['mode'] = 'local'
    let patch: Partial<Profile> = {}
    try {
      const response = await fetch('/api/planner-intent', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'tirana-profile', message: value }), signal: AbortSignal.timeout(22000),
      })
      if (response.ok) {
        const payload = await response.json() as { profile?: Partial<Profile> }
        if (payload.profile) { mode = 'model'; patch = payload.profile }
      }
    } catch { /* The directory can interpret common requests locally. */ }
    const previous = conversation ?? profile
    const updated = applyTouristIntent(previous, request, patch, time)
    const resolved = resolveProfile(updated, time)
    const changes = Object.keys(request.patch).length > 0 || Object.keys(patch).length > 0 || request.requested.length > 0 || request.duration
    const notices = [
      request.ambiguousReturn ? 'The return time is unclear. Your current limit is shown below. Enter an exact time such as “back by 20:00”.' : '',
      request.continuous ? 'The planner uses a total walking limit. Confirm whether you also want a limit across all walking legs.' : '',
      !changes && !conversation ? 'Add an interest, place name or time limit to narrow these suggestions.' : '',
    ].filter(Boolean)
    setConversation(updated)
    const query = changes && (current.requested.length || current.patch.interests?.length) ? value : [priorQuery, value].join(' ')
    setPriorQuery(query.slice(-1800))
    setPriorRequest(request)
    setResult({ ...touristPicks(tiranaPlaces, resolved, request, query), profile: updated, notices, mode })
    setLoading(false)
  }

  const resolved = result && resolveProfile(result.profile, time)

  return <section className="tourist-assistant" id="ask-tourist" aria-labelledby={id + '-title'}>
    <div className="tourist-assistant-heading">
      <span className="tourist-assistant-icon"><Sparkles size={23} aria-hidden="true" /></span>
      <div><h2 id={id + '-title'}>{editing ? 'Adjust with AI Tourist' : 'Ask AI Tourist'}</h2>
        <p>{editing ? 'Change the time, interests or transport in a sentence.' : 'Find something to do in Tirana in English or Albanian.'}</p></div>
    </div>
    <form onSubmit={(event) => { event.preventDefault(); void ask() }}>
      <label htmlFor={id + '-message'}>{result || editing ? 'What would you change?' : 'What are you looking for?'}</label>
      <div className="tourist-assistant-input">
        <textarea ref={field} id={id + '-message'} rows={2} value={message} maxLength={800} required
          placeholder={editing ? 'Only 2 hours, back by 18:00' : 'A rainy afternoon with kids and a place for local food…'}
          onChange={(event) => setMessage(event.target.value)} />
        <button type="submit" className="tirana-primary" disabled={loading || !message.trim()}>
          {loading ? 'Checking…' : result || editing ? 'Update ideas' : 'Find ideas'} <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
    {!editing && !result && <div className="tourist-assistant-prompts" aria-label="Example requests">
      {prompts.map((prompt, index) => <button type="button" className="tirana-outline" key={prompt} disabled={loading}
        onClick={() => { setMessage(prompt); field.current?.focus() }}>{['Friends & nightlife', 'Indoor family day', 'History & local food'][index]}</button>)}
    </div>}
    {loading && <p role="status">Reading your request and checking the Tirana catalog…</p>}
    {other && <p role="status">{other.id === 'theth'
      ? <>Open the <a href={destinationHref(other.id) + '/plan'}>Theth day planner</a> to check trails, walking limits and return transport.</>
      : <>AI Tourist builds city itineraries for Tirana. <a href={destinationHref(other.id)}>Explore {other.name}</a> on the Albania map.</>}</p>}
    {result && resolved && <div className="tourist-assistant-result" aria-busy={loading}>
      <div className="tourist-assistant-summary">
        <h3>Your trip brief</h3>
        <span>{result.mode === 'model' ? 'AI-assisted' : 'Catalog mode'}</span>
        <p>{resolved.companion} · {resolved.size} {resolved.size === 1 ? 'person' : 'people'} · {resolved.date} · {resolved.start}–{resolved.end} · {resolved.transport === 'walk' ? 'Walking' : resolved.transport === 'car' ? 'Car' : 'Taxi'}
          {resolved.walking !== null && ' · ' + resolved.walking + ' min total walking'}{resolved.budget !== null && ' · ' + resolved.budget.toLocaleString('en-GB') + ' ALL per person'}</p>
        {(resolved.interests.length > 0 || resolved.atmosphere || resolved.dietary.length > 0) &&
          <p>{[...resolved.interests, resolved.atmosphere, ...resolved.dietary].filter(Boolean).join(' · ')}</p>}
        <p className="tourist-assistant-hint">Trip brief includes your current preferences and any defaults. Edit it in the message or apply it to the form.</p>
      </div>
      {result.notices.map((notice) => <p className="tourist-assistant-hint" key={notice}>{notice}</p>)}
      {result.missing.length > 0 && <p className="tourist-assistant-hint">Check availability separately for {result.missing.join(', ').toLowerCase()}. Other catalog options are below.</p>}
      {result.picks.length === 0 && <p>No catalog places match the current limits. Try another interest or widen the available time.</p>}
      <div className="tourist-assistant-places">
        {result.picks.map(({ place, reason, issue, pendingCost }) => {
          const cover = tiranaGalleryPhotos(place)[0]
          const alreadySaved = saved.includes(place.id)
          return <article key={place.id}>
            <img src={'src' in cover ? cover.src : tiranaImage(cover.asset)} alt={cover.caption} loading="lazy" referrerPolicy="no-referrer"
              onError={(event) => { event.currentTarget.hidden = true }} />
            <div>
              <span><MapPin size={13} aria-hidden="true" /> {place.area}</span>
              {cover.contextual && <small>Illustrative photo</small>}
              <h4><a href={placeHref(place)} onClick={(event) => onOpen(event, place)}>{place.name}</a></h4>
              <p>{reason}</p>
              {issue && <small>{issue}</small>}
              {!issue && pendingCost && <small>Cost to confirm</small>}
              <button type="button" className="tirana-outline" aria-pressed={alreadySaved} onClick={() => {
                onSave(place.id)
                setFeedback(alreadySaved ? place.name + ' removed from My day.' : place.name + ' added to My day.')
              }}>{alreadySaved ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}{alreadySaved ? 'Saved in My day' : 'Add to My day'}</button>
            </div>
          </article>
        })}
      </div>
      <div className="tourist-assistant-actions">
        <button type="button" className="tirana-primary" disabled={loading || Boolean(result.notices.some((notice) => notice.startsWith('The return time')))}
          onClick={() => onBuild(result.profile, result.picks.filter(({ issue }) => !issue).map(({ place }) => place.id))}><Compass size={16} aria-hidden="true" />{editing ? 'Rebuild itinerary' : 'Build itinerary'}</button>
        <button type="button" className="tirana-outline" disabled={loading} onClick={() => { onApply(result.profile); setApplied(true) }}>{applied ? 'Preferences applied' : 'Apply to preferences'}</button>
      </div>
      <span className="tirana-sr" role="status">{feedback}</span>
    </div>}
  </section>
}
