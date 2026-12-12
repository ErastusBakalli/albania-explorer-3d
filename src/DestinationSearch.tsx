import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowUpRight, MapPin, Search } from 'lucide-react'
import { destinations, type Destination } from './destinations'
import { recordDestinationSearch } from './businessTracking'

const label = ({ name, category }: Destination) => `${name}, ${category}`
const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()

type SearchProps = {
  value: string
  onChange: (value: string) => void
  onSelect: (place: Destination) => void
}

export function DestinationSearch({ value, onChange, onSelect }: SearchProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const query = normalize(value)
  const options = query ? destinations.filter((place) => normalize(label(place)).includes(query)) : []
  const active = options[index]
  const expanded = open && Boolean(query)

  function choose(place: Destination) {
    setOpen(false)
    setIndex(0)
    recordDestinationSearch(place.id)
    onSelect(place)
    if (window.matchMedia('(pointer: coarse)').matches) input.current?.blur()
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && options.length) {
      event.preventDefault()
      const offset = event.key === 'ArrowDown' ? 1 : -1
      setIndex(open ? (index + offset + options.length) % options.length : 0)
      setOpen(true)
    }
  }

  return (
    <section className="search-area" aria-labelledby="search-title">
      <h2 id="search-title">Explore Albania</h2>
      <form className="destination-search" onSubmit={(event) => {
        event.preventDefault()
        if (active) choose(active)
        else setOpen(true)
      }}>
        <div className="search-field">
          <Search size={20} aria-hidden="true" />
          <input ref={input} type="text" role="combobox" aria-label="Search destinations" aria-autocomplete="list"
            aria-controls={id} aria-expanded={expanded && options.length > 0}
            aria-activedescendant={expanded && active ? `${id}-${active.id}` : undefined}
            placeholder="Where do you want to go?" autoComplete="off" enterKeyHint="search" value={value}
            onFocus={() => setOpen(true)} onKeyDown={handleKey}
            onBlur={(event) => {
              if (!event.currentTarget.form?.contains(event.relatedTarget)) setOpen(false)
            }}
            onChange={(event) => {
              onChange(event.target.value)
              setIndex(0)
              setOpen(true)
            }} />
          <button type="submit" className="search-submit" aria-label="Fly to destination" disabled={!active}>
            <ArrowUpRight size={20} aria-hidden="true" />
          </button>
        </div>
        <ul id={id} className="search-options" role="listbox" aria-label="Destination suggestions" hidden={!expanded || !options.length}>
          {options.map((place, optionIndex) => (
            <li key={place.id} id={`${id}-${place.id}`} role="option" aria-selected={index === optionIndex}
              onPointerDown={(event) => event.preventDefault()} onClick={() => choose(place)}>
              <MapPin size={16} aria-hidden="true" /> {label(place)}
            </li>
          ))}
        </ul>
        {expanded && options.length === 0 && <p className="search-empty" role="status">No matching destinations</p>}
      </form>
    </section>
  )
}
