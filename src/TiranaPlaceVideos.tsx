import { useId, useState } from 'react'
import { ArrowUpRight, Play, X } from 'lucide-react'
import { venueVideos } from './tiranaVenueVideos'

export function TiranaPlaceVideos({ placeId }: { placeId: string }) {
  const id = useId()
  const [playing, setPlaying] = useState<number | null>(null)
  const [failed, setFailed] = useState<number | null>(null)
  const clips = venueVideos[placeId]
  if (!clips?.length) return null

  const active = playing === null ? undefined : clips[playing]
  const youtube = active && 'youtube' in active ? active.youtube : undefined
  return <section className="tirana-venue-videos" aria-label="Venue videos">
    <div className="tirana-video-options">
      {clips.map((video, index) => <button key={video.title} type="button" className="tirana-outline" aria-controls={id}
        aria-expanded={playing === index} onClick={() => setPlaying(playing === index ? null : index)}>
        <Play size={15} aria-hidden="true" /> {video.title}
      </button>)}
    </div>
    <div id={id}>
      {active && <div className="tirana-video-player">
        <div className="tirana-video-heading">
          <span>{active.title} · {active.publisher}</span>
          <button type="button" aria-label="Close video" onClick={() => setPlaying(null)}><X size={17} aria-hidden="true" /></button>
        </div>
        {youtube ? <iframe key={youtube} src={'https://www.youtube-nocookie.com/embed/' + youtube + '?autoplay=1'}
          title={active.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          : 'file' in active && (failed === playing ? <p role="status">Video unavailable here. Open it on the venue’s site.</p>
            : <video key={active.file} controls autoPlay muted playsInline preload="metadata" src={active.file}
              aria-label={active.title} onError={() => setFailed(playing)} />)}
        <a href={youtube ? 'https://www.youtube.com/watch?v=' + youtube : 'page' in active ? active.page : undefined}
          target="_blank" rel="noreferrer">{youtube ? 'Watch on YouTube' : 'Open venue video source'} <ArrowUpRight size={13} aria-hidden="true" /></a>
      </div>}
    </div>
  </section>
}

