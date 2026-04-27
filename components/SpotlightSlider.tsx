'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

interface SpotlightAnime {
  id: string
  name: string
  jname: string
  poster: string
  banner: string
  type: string
  description: string
  episodes: { sub: number | null; dub: number | null }
}

export default function SpotlightSlider({ animes }: { animes: SpotlightAnime[] }) {
  const [current, setCurrent] = useState(0)

  const next = useCallback(() => setCurrent(c => (c + 1) % animes.length), [animes.length])
  const prev = () => setCurrent(c => (c - 1 + animes.length) % animes.length)

  useEffect(() => {
    const id = setInterval(next, 10000)
    return () => clearInterval(id)
  }, [next])

  if (!animes.length) return null
  const anime = animes[current]

  return (
    <div className="deslide-wrap">
      <div className="container" style={{ maxWidth: '100%', width: '100%' }}>
        <div id="slider">
          <div className="swiper-wrapper" style={{ transform: 'none', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
            <div className="swiper-slide" style={{ width: '100%', height: '100%' }}>
              <div className="deslide-item">
                <div className="deslide-cover">
                  <div className="deslide-cover-img">
                    <img
                      src={anime.banner || anime.poster}
                      alt={anime.name}
                      style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'none' }}
                    />
                  </div>
                </div>
                <div className="deslide-item-content">
                  <div className="desi-sub-text">#{current + 1} Spotlight</div>
                  <div className="desi-head-title dynamic-name" data-jname={anime.jname}>{anime.name}</div>
                  <div className="sc-detail">
                    <div className="scd-item"><i className="fas fa-play-circle mr-1" /> {anime.type}</div>
                    <div className="scd-item mr-1"><span className="quality">HD</span></div>
                    <div className="scd-item">
                      {anime.episodes?.sub != null && <span className="quality bg-white">SUB</span>}
                      {anime.episodes?.dub != null && <span className="quality bg-white">DUB</span>}
                    </div>
                    <div className="desi-description">{anime.description}</div>
                  </div>
                  <div className="desi-buttons">
                    <Link href={`/anime/${anime.id}`} className="btn btn-primary btn-radius mr-2">
                      <i className="fas fa-play-circle mr-2" />Watch Now
                    </Link>
                  </div>
                </div>
                <div className="clearfix" />
              </div>
            </div>
          </div>

          {/* Pagination dots */}
          <div className="swiper-pagination swiper-pagination-clickable swiper-pagination-bullets" style={{ display: 'block' }}>
            {animes.map((_, i) => (
              <span
                key={i}
                className={`swiper-pagination-bullet${i === current ? ' swiper-pagination-bullet-active' : ''}`}
                onClick={() => setCurrent(i)}
                style={{ cursor: 'pointer' }}
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="swiper-navigation">
            <div className="swiper-button swiper-button-next" role="button" aria-label="Next slide" onClick={next} style={{ cursor: 'pointer' }}>
              <i className="fas fa-angle-right" />
            </div>
            <div className="swiper-button swiper-button-prev" role="button" aria-label="Previous slide" onClick={prev} style={{ cursor: 'pointer' }}>
              <i className="fas fa-angle-left" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
