import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Images, Maximize2, X } from 'lucide-react'
import { googleMapsBrowserKey } from './googlePlaces'
import { photoLicense, photoSource, type TiranaPlace } from './tiranaCatalog'
import { tiranaGalleryPhotos } from './tiranaGalleryPhotos'
import { venuePhotoCredit } from './tiranaVenuePhotos'
import { fetchVenueAlbum, type PlacePhotoAlbum } from './tiranaGooglePhotos'
import { placeMapsLink, tiranaImage } from './tiranaLinks'
import { TiranaPlaceVideos } from './TiranaPlaceVideos'

type Photo = {
  id: string
  caption: string
  contextual?: boolean
  url: (width: number) => string
  credits: React.ReactNode
  venuePreview?: boolean
}

function Credits({ photo }: { photo: Photo }) {
  return <>{photo.caption}{photo.credits && <> · {photo.credits}</>}</>
}

export function TiranaPlaceGallery({ place }: { place: TiranaPlace }) {
  const [google, setGoogle] = useState<PlacePhotoAlbum>()
  const [requested, request] = useState(false)
  const [album, setAlbum] = useState<'catalog' | 'google'>('catalog')
  const maps = placeMapsLink(place)
  const localPhotos: Photo[] = tiranaGalleryPhotos(place).map((photo) => 'src' in photo ? {
    id: photo.asset, caption: photo.caption, url: (width) => width <= 300 ? (photo.thumbnail ?? photo.src) : photo.src, venuePreview: true,
    credits: <a href={photo.page} target="_blank" rel="noreferrer">{venuePhotoCredit(photo)} <ArrowUpRight size={13} aria-hidden="true" /></a>,
  } : {
    id: photo.asset, caption: photo.caption, contextual: photo.contextual, url: () => tiranaImage(photo.asset),
    credits: <><a href={photoSource(photo)} target="_blank" rel="noreferrer">{photo.author}</a> · <a href={photoLicense(photo)} target="_blank" rel="noreferrer">{photo.license}</a></>,
  })

  useEffect(() => {
    if (!requested || !googleMapsBrowserKey) return
    let active = true
    const unavailable = () => {
      if (!active) return
      active = false
      setGoogle({ photos: [], attributions: [] })
    }
    const timer = window.setTimeout(unavailable, 12000)
    fetchVenueAlbum(place, googleMapsBrowserKey).then((result) => {
      if (!active) return
      window.clearTimeout(timer)
      setGoogle(result)
      if (result.photos.length) setAlbum('google')
    }).catch(unavailable)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [place, requested])

  const googlePhotos: Photo[] = google?.photos.map((photo, index) => ({
    id: String(index), caption: place.name, url: (maxWidth) => photo.getURI({ maxWidth }),
    credits: <span className="tirana-google-photo-credit">
      {photo.authorAttributions.map(({ displayName, uri, photoURI }) => <span key={uri ?? displayName}>
        {photoURI && <img src={photoURI} alt="" loading="lazy" />}
        {uri ? <a href={uri} target="_blank" rel="noreferrer">{displayName}</a> : displayName}
      </span>)}
      <a href={photo.googleMapsURI || maps} target="_blank" rel="noreferrer">View on Google Maps</a>
      {photo.flagContentURI && <a href={photo.flagContentURI} target="_blank" rel="noreferrer">Report photo</a>}
      {google.attributions.map(({ provider, providerURI }) => providerURI
        ? <a key={providerURI} href={providerURI} target="_blank" rel="noreferrer">{provider}</a> : <span key={provider}>{provider}</span>)}
    </span>,
  })) ?? []

  return <section className="tirana-gallery" aria-label={'Photos for ' + place.name}>
    {googlePhotos.length > 0 && <div className="tirana-gallery-tabs" role="group" aria-label="Photo sources">
      <button type="button" aria-pressed={album === 'catalog'} onClick={() => setAlbum('catalog')}>
        {localPhotos.length === 1 && localPhotos[0].contextual ? 'Illustrative photo' : 'Curated photos'}
      </button>
      <button type="button" aria-pressed={album === 'google'} onClick={() => setAlbum('google')}>Google Maps · {googlePhotos.length}</button>
    </div>}
    <GalleryRail key={album} name={place.name} photos={album === 'google' ? googlePhotos : localPhotos} />
    <div className="tirana-gallery-tools">
      {googleMapsBrowserKey && !requested && <button type="button" className="tirana-outline" onClick={() => request(true)}>
        <Images size={16} aria-hidden="true" /> More photos from Google Maps
      </button>}
      <a href={maps} target="_blank" rel="noreferrer">Photos on Google Maps <ArrowUpRight size={14} aria-hidden="true" /></a>
      {place.venuePhotos && <a href={place.venuePhotos} target="_blank" rel="noreferrer">Venue photos <ArrowUpRight size={14} aria-hidden="true" /></a>}
      {requested && !google && <span role="status">Loading venue photos…</span>}
      {google && !googlePhotos.length && <span role="status">No gallery was available here. Open the venue photos on Google Maps.</span>}
    </div>
    <TiranaPlaceVideos placeId={place.id} />
  </section>
}

function GalleryRail({ name, photos }: { name: string; photos: Photo[] }) {
  const frame = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [index, setIndex] = useState(0)
  const [enlarged, setEnlarged] = useState<number | 'grid' | null>(null)
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  const id = useId()
  const photo = photos[index]
  const multiple = photos.length > 1

  function goTo(next: number) {
    const rail = frame.current
    if (!rail || next < 0 || next >= photos.length) return
    rail.scrollTo({ left: rail.clientWidth * next, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  function showPhoto(position: number | 'grid') {
    setEnlarged(position)
    dialog.current?.showModal()
  }

  return <>
    <div className="tirana-gallery-visual">
      <div id={id} className="tirana-gallery-rail" ref={frame} tabIndex={multiple ? 0 : undefined}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          goTo(index + (event.key === 'ArrowRight' ? 1 : -1))
        }} onScroll={(event) => {
          const rail = event.currentTarget
          const next = Math.round(rail.scrollLeft / rail.clientWidth)
          setIndex(Math.max(0, Math.min(photos.length - 1, next)))
        }}>
        {photos.map((item, position) => <figure key={item.id} className="tirana-gallery-slide">
          {failed.has(item.id)
            ? <span className="tirana-gallery-unavailable">Photo unavailable</span>
            : <img src={item.url(1280)} alt={item.caption} fetchPriority={position === 0 ? 'high' : 'auto'}
              loading={position === 0 ? 'eager' : 'lazy'} draggable={false} referrerPolicy={item.venuePreview ? 'no-referrer' : undefined}
              onError={() => setFailed((current) => new Set(current).add(item.id))} />}
          {item.contextual && <span className="tirana-gallery-illustration">Illustrative photo</span>}
        </figure>)}
      </div>
      <div className="tirana-gallery-view-buttons">
        {multiple && <button type="button" className="tirana-gallery-expand tirana-gallery-all" onClick={() => showPhoto('grid')}>
          <Images size={16} aria-hidden="true" /> All {photos.length} photos
        </button>}
        {!failed.has(photo.id) && <button type="button" className="tirana-gallery-expand" onClick={() => showPhoto(index)} aria-label="Expand current photo">
          <Maximize2 size={19} aria-hidden="true" />
        </button>}
      </div>
      {multiple && <div className="tirana-gallery-nav">
        <button type="button" aria-label="Previous photo" aria-controls={id} disabled={index === 0} onClick={() => goTo(index - 1)}><ChevronLeft size={21} aria-hidden="true" /></button>
        <span aria-live="polite">{index + 1} / {photos.length}</span>
        <button type="button" aria-label="Next photo" aria-controls={id} disabled={index === photos.length - 1} onClick={() => goTo(index + 1)}><ChevronRight size={21} aria-hidden="true" /></button>
      </div>}
    </div>
    {multiple && <div className="tirana-gallery-thumbs" role="group" aria-label="Choose photo">
      {photos.map((item, position) => <button type="button" key={item.id} aria-label={'Photo ' + (position + 1) + ': ' + item.caption}
        aria-current={position === index ? 'true' : undefined} onClick={() => goTo(position)}>
        {failed.has(item.id) ? <Images size={18} aria-hidden="true" /> : <img src={item.url(240)} alt="" loading="lazy" referrerPolicy={item.venuePreview ? 'no-referrer' : undefined} />}
      </button>)}
    </div>}
    <div className="tirana-gallery-credit"><span><Credits photo={photo} /></span></div>
    <dialog className="tirana-lightbox" ref={dialog} aria-label={name + ' photo gallery'} onClose={() => setEnlarged(null)}
      onClick={(event) => { if (event.target === dialog.current) dialog.current?.close() }}
      onKeyDown={(event) => {
        if (typeof enlarged !== 'number' || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
        event.preventDefault()
        setEnlarged(Math.max(0, Math.min(photos.length - 1, enlarged + (event.key === 'ArrowRight' ? 1 : -1))))
      }}>
      {enlarged !== null && <div className={enlarged === 'grid' ? 'tirana-lightbox-body tirana-lightbox-album' : 'tirana-lightbox-body'}>
        <div className="tirana-lightbox-head">
          {enlarged === 'grid' ? <span>{name} · {photos.length} photos</span> : multiple
            ? <button type="button" className="tirana-lightbox-back" onClick={() => { close.current?.focus(); setEnlarged('grid') }}><Images size={16} aria-hidden="true" /> All photos</button>
            : <span>{name}</span>}
          <button type="button" ref={close} autoFocus onClick={() => dialog.current?.close()} aria-label="Close photo"><X size={22} /></button>
        </div>
        {enlarged === 'grid' ? <div className="tirana-lightbox-grid">
          {photos.map((item, position) => <button type="button" key={item.id} onClick={() => { close.current?.focus(); setEnlarged(position) }}
            disabled={failed.has(item.id)}>
            {failed.has(item.id) ? <span className="tirana-gallery-unavailable">Photo unavailable</span>
              : <img src={item.url(300)} alt="" loading="lazy" referrerPolicy={item.venuePreview ? 'no-referrer' : undefined} />}
            <span>{item.caption}{item.contextual && ' · Illustrative photo'}</span>
          </button>)}
        </div> : <>
          <img className="tirana-lightbox-image" src={photos[enlarged].url(1600)} alt={photos[enlarged].caption}
          referrerPolicy={photos[enlarged].venuePreview ? 'no-referrer' : undefined} />
          <div className="tirana-lightbox-footer">
            <button type="button" aria-label="Previous enlarged photo" disabled={enlarged === 0} onClick={() => setEnlarged(enlarged - 1)}><ChevronLeft size={22} /></button>
            <div><span>{enlarged + 1} / {photos.length} · </span>{photos[enlarged].contextual && <span>Illustrative photo · </span>}<Credits photo={photos[enlarged]} /></div>
            <button type="button" aria-label="Next enlarged photo" disabled={enlarged === photos.length - 1} onClick={() => setEnlarged(enlarged + 1)}><ChevronRight size={22} /></button>
          </div>
        </>}
      </div>}
    </dialog>
  </>
}
