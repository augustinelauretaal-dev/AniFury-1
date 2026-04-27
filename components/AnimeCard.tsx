import Link from 'next/link'
import Image from 'next/image'
import type { Anime } from '@/lib/api'

export default function AnimeCard({ anime }: { anime: Anime }) {
  return (
    <div className="flw-item">
      <div className="film-poster">
        {anime.episodes?.sub && (
          <div className="tick ltr">
            <div className="tick-item-sub tick-eps amp-algn">SUB</div>
          </div>
        )}
        {anime.episodes?.dub && (
          <div className="tick rtl">
            <div className="tick-item-dub tick-eps amp-algn">DUB</div>
          </div>
        )}
        <Image
          src={anime.poster || '/images/no_poster.jpg'}
          alt={anime.name}
          fill
          className="film-poster-img"
          style={{ objectFit: 'cover' }}
          unoptimized
        />
        <Link className="film-poster-ahref" href={`/anime/${anime.id}`} title={anime.name}>
          <i className="fas fa-play" />
        </Link>
      </div>
      <div className="film-detail">
        <h3 className="film-name">
          <Link href={`/anime/${anime.id}`} title={anime.name} data-jname={anime.jname}>
            {anime.name}
          </Link>
        </h3>
        <div className="fd-infor">
          <span className="fdi-item">{anime.type}</span>
          {anime.episodes?.sub != null && (
            <><span className="dot" /><span className="fdi-item">Sub {anime.episodes.sub}</span></>
          )}
        </div>
      </div>
    </div>
  )
}
