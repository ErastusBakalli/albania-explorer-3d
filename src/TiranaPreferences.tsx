import { useId, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, CalendarDays, ChevronDown, MessageSquare, Minus, Plus, SlidersHorizontal, Users } from 'lucide-react'
import { photoLicense, photoSource, tiranaPlaces } from './tiranaCatalog'
import { ages, atmospheres, companions, diets, interests, moods, type Profile } from './tiranaProfile'
import { origins } from './tiranaPlanning'
import type { TiranaTime } from './tiranaTime'

type Context = 'companion' | 'size' | 'when'
type UpdateProfile = (update: (current: Profile) => Profile) => void
const quickCompanions = companions.filter((option) => option !== 'Group')
const dateLabel = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export function TiranaPreferences({ profile, time, onChange, onBuild }: {
  profile: Profile; time: TiranaTime; onChange: UpdateProfile; onBuild?: () => void
}) {
  const [panel, setPanel] = useState<Context | null>(null)
  const [datePicker, setDatePicker] = useState(false)
  const [describing, setDescribing] = useState(false)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [reading, setReading] = useState(false)
  const id = useId()
  const triggers = useRef<Partial<Record<Context, HTMLButtonElement | null>>>({})
  const input = useRef<HTMLInputElement>(null)
  const update = (patch: Partial<Profile>) => onChange((current) => ({ ...current, ...patch }))
  const optionalNumber = (value: string) => value === '' ? null : Math.max(0, Number(value))
  const whenLabel = profile.when === 'tonight' ? 'Tonight' : profile.when === 'date'
    ? dateLabel.format(new Date(profile.date + 'T12:00:00Z')) : 'Today'

  function close(context: Context) {
    setPanel(null)
    triggers.current[context]?.focus({ preventScroll: true })
  }

  function selectWhen(when: Profile['when'], date = time.date) {
    update({ when, date })
    close('when')
  }

  function contextControl(context: Context, title: string, value: string, icon: ReactNode, content: ReactNode) {
    const open = panel === context
    return <div className="tirana-context-control" onBlur={(event) => {
      if (open && !event.currentTarget.contains(event.relatedTarget)) setPanel(null)
    }} onKeyDown={(event) => {
      if (open && event.key === 'Escape') { event.stopPropagation(); close(context) }
    }}>
      <button type="button" className="tirana-context-trigger" aria-label={title + ' ' + value} aria-expanded={open}
        aria-controls={id + context} ref={(element) => { triggers.current[context] = element }} onClick={() => {
          setPanel(open ? null : context)
          if (context === 'when') setDatePicker(profile.when === 'date')
        }}>{icon}<span>{value}</span><ChevronDown size={12} aria-hidden="true" /></button>
      {open && <div className="tirana-context-popover" id={id + context} role="group" aria-label={title}>{content}</div>}
    </div>
  }

  async function interpret() {
    if (reading || !message.trim()) return
    setReading(true)
    setStatus('')
    try {
      const response = await fetch('/api/planner-intent', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'tirana-profile', message }),
      })
      if (!response.ok) throw new Error('Unavailable')
      const { profile: patch } = await response.json() as { profile: Partial<Profile> }
      update({ ...patch, ...(patch.date ? { when: 'date' } : {}), ...(patch.age !== undefined ? { ageDeclared: false } : {}) })
      setStatus('Preferences updated. Review them in Fine-tune my plan.')
    } catch { setStatus('AI is unavailable. You can still choose your preferences here.') }
    finally { setReading(false) }
  }

  return <section className="tirana-personalize" aria-labelledby={id + 'title'}>
    <h2 id={id + 'title'}>What are you in the mood for?</h2>
    <div className="tirana-moods" role="group" aria-label="Trip moods">
      {moods.map(({ id: mood, title, photo }) => <button key={mood} className={'tirana-mood mood-' + mood} type="button"
        aria-pressed={profile.moods.includes(mood)} onClick={() => onChange((current) => ({
          ...current, moods: current.moods.includes(mood) ? current.moods.filter((entry) => entry !== mood) : [...current.moods, mood],
        }))}>
        <img src={import.meta.env.BASE_URL + 'tirana/' + photo + '.jpg'} alt="" draggable={false} />
        <span>{title}</span>
      </button>)}
    </div>

    <div className="tirana-profile-toolbar">
      <div className="tirana-context" role="group" aria-label="Trip context">
        {contextControl('companion', 'Who’s coming?', profile.companion, <Users size={15} aria-hidden="true" />, quickCompanions.map((option) =>
          <button key={option} type="button" aria-pressed={profile.companion === option} onClick={() => {
            update({ companion: option, size: option === 'Solo' ? 1 : option === 'Couple' ? 2 : Math.max(2, profile.size) })
            close('companion')
          }}>{option}</button>))}
        {contextControl('size', 'Group size', profile.size + (profile.size === 1 ? ' person' : ' people'), null,
          <div className="tirana-stepper">
            <button type="button" aria-label="Decrease group size" aria-disabled={profile.size <= 1} onClick={() => {
              if (profile.size > 1) onChange((current) => ({ ...current, size: Math.max(1, current.size - 1) }))
            }}><Minus size={16} aria-hidden="true" /></button>
            <output aria-label="Number of people">{profile.size}</output>
            <button type="button" aria-label="Increase group size" aria-disabled={profile.size >= 100} onClick={() => {
              if (profile.size < 100) onChange((current) => ({ ...current, size: Math.min(100, current.size + 1) }))
            }}><Plus size={16} aria-hidden="true" /></button>
          </div>)}
        {contextControl('when', 'When?', whenLabel, <CalendarDays size={15} aria-hidden="true" />, <>
          <button type="button" aria-pressed={profile.when === 'today'} onClick={() => selectWhen('today')}>Today</button>
          <button type="button" aria-pressed={profile.when === 'tonight'} onClick={() => selectWhen('tonight')}>Tonight</button>
          <button type="button" aria-expanded={datePicker} onClick={() => setDatePicker(!datePicker)}>Pick a date</button>
          {datePicker && <form className="tirana-date-choice" onSubmit={(event) => {
            event.preventDefault()
            const date = new FormData(event.currentTarget).get('date')
            if (typeof date === 'string' && date) selectWhen('date', date)
          }}>
            <label className="tirana-sr" htmlFor={id + 'date'}>Trip date</label>
            <input id={id + 'date'} type="date" name="date" defaultValue={profile.when === 'date' ? profile.date : time.date} required />
            <button type="submit">Use date</button>
          </form>}
        </>)}
      </div>
      {onBuild && <button type="button" className="tirana-primary tirana-build" onClick={onBuild}>Build my day <ArrowRight size={16} aria-hidden="true" /></button>}
    </div>

    <div className="tirana-advanced">
      <details className="tirana-more">
        <summary><SlidersHorizontal size={15} aria-hidden="true" /> Fine-tune my plan <ChevronDown size={12} aria-hidden="true" /></summary>
        <div className="tirana-profile-fields">
          <div><label htmlFor={id + 'age'}>Age range (optional)</label>
            <select id={id + 'age'} value={profile.age} onChange={(event) => update({ age: event.target.value as Profile['age'], ageDeclared: Boolean(event.target.value) })}>
              <option value="">Any age</option>{ages.map((option) => <option key={option}>{option}</option>)}
            </select></div>
          <label>Start time<input type="time" value={profile.start} onChange={(event) => { if (event.target.value) update({ start: event.target.value }) }} /></label>
          <label>Return by<input type="time" value={profile.end} onChange={(event) => { if (event.target.value) update({ end: event.target.value }) }} /></label>
          <label>Budget per person (ALL)<input type="number" min="0" value={profile.budget ?? ''} onChange={(event) => update({ budget: optionalNumber(event.target.value) })} /></label>
          <label>Children aged 3 and under<input type="number" min="0" max={profile.size} value={Math.min(profile.childrenUpToThree ?? 0, profile.size)}
            onChange={(event) => update({ childrenUpToThree: Math.min(profile.size, Math.floor(optionalNumber(event.target.value) ?? 0)) })} /></label>
          <div><label htmlFor={id + 'origin'}>Starting point</label>
            <select id={id + 'origin'} value={profile.origin} onChange={(event) => update({ origin: event.target.value })}>{origins.map(({ id: origin, name }) => <option key={origin} value={origin}>{name}</option>)}</select></div>
          <div><label htmlFor={id + 'transport'}>Transport</label>
            <select id={id + 'transport'} value={profile.transport} onChange={(event) => update({ transport: event.target.value as Profile['transport'] })}><option value="walk">Walk</option><option value="taxi">Taxi</option><option value="car">Private car</option></select></div>
          <label>Total walking limit (min)<input type="number" min="0" value={profile.walking ?? ''} onChange={(event) => update({ walking: optionalNumber(event.target.value) })} /></label>
          <div><label htmlFor={id + 'atmosphere'}>Atmosphere</label>
            <select id={id + 'atmosphere'} value={profile.atmosphere} onChange={(event) => update({ atmosphere: event.target.value as Profile['atmosphere'] })}>
              <option value="">Any atmosphere</option>{atmospheres.map((option) => <option key={option}>{option}</option>)}
            </select></div>
        </div>
        <fieldset><legend>Additional interests</legend><div className="tirana-interest-list">
          {interests.map((option) => <button type="button" aria-pressed={profile.interests.includes(option)} key={option} onClick={() =>
            onChange((current) => ({ ...current, interests: current.interests.includes(option) ? current.interests.filter((item) => item !== option) : [...current.interests, option] }))}>{option}</button>)}
        </div></fieldset>
        <fieldset><legend>Dietary preferences</legend><div className="tirana-interest-list">
          {diets.map((option) => <button type="button" aria-pressed={profile.dietary.includes(option)} key={option} onClick={() =>
            onChange((current) => ({ ...current, dietary: current.dietary.includes(option) ? current.dietary.filter((item) => item !== option) : [...current.dietary, option] }))}>{option}</button>)}
        </div></fieldset>
        <details className="tirana-mood-credits"><summary>Photo credits</summary>
          <ul>{moods.map(({ photo, title }) => {
            const asset = tiranaPlaces.find((place) => place.id === photo)?.photo
            return asset && <li key={photo}>{title} · <a href={photoSource(asset)} target="_blank" rel="noreferrer">{asset.author}</a> · <a href={photoLicense(asset)} target="_blank" rel="noreferrer">{asset.license}</a></li>
          })}</ul>
        </details>
      </details>

      <button type="button" className="tirana-describe-toggle" aria-expanded={describing} aria-controls={id + 'description'} onClick={() => {
        setDescribing(!describing)
        if (!describing) requestAnimationFrame(() => input.current?.focus({ preventScroll: true }))
      }}><MessageSquare size={15} aria-hidden="true" /> Describe your day</button>
      {describing && <form id={id + 'description'} className="tirana-ai-input" onSubmit={(event) => { event.preventDefault(); void interpret() }}>
        <label className="tirana-sr" htmlFor={id + 'message'}>Describe your day in English or Albanian</label>
        <input id={id + 'message'} ref={input} value={message} maxLength={800} onChange={(event) => setMessage(event.target.value)} placeholder="Six friends, football and local food" />
        <button type="submit" className="tirana-outline" disabled={reading || !message.trim()}>{reading ? 'Reading…' : 'Read preferences'}</button>
        {status && <p className="tirana-profile-status" role="status">{status}</p>}
      </form>}
    </div>
  </section>
}
