import { getAnime, getEpisodes, getAnimeExtra } from '@/lib/api'
import { config } from '@/lib/config'
import Sidebar from '@/components/Sidebar'
import AnimeCard from '@/components/AnimeCard'
import NextAiringCountdown from '@/components/NextAiringCountdown'
import Link from 'next/link'
import type { Metadata } from 'next'
import WatchControls from './WatchControls'

function parseSlug(slug: string[]) {
  const raw = slug.join('/')
  const [animeId, epPart] = raw.split('?ep=')
  return { animeId, epNum: epPart || '' }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params
  const { animeId, epNum } = parseSlug(slug)
  try {
    const data = await getAnime(animeId)
    return { title: `Watch ${data.anime.info.name} Episode ${epNum} - ${config.title}` }
  } catch {
    return { title: config.title }
  }
}

export default async function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ ep?: string; lang?: string }>
}) {
  const { slug } = await params
  const sp = await searchParams
  const { animeId } = parseSlug(slug)
  const epNum = sp.ep || ''
  const lang = sp.lang === 'dub' ? 'dub' : 'sub'

  let animeData: any, episodes: any[] = [], extra: any = { related: [], recommended: [], nextAiring: null }
  try {
    ;[animeData, episodes, extra] = await Promise.all([
      getAnime(animeId),
      getEpisodes(animeId),
      getAnimeExtra(animeId),
    ])
  } catch {
    return <div style={{ padding: 40, color: '#fff' }}>Anime not found.</div>
  }

  const info = animeData.anime.info
  const moreInfo = animeData.anime.moreInfo

  const currentEp = episodes.find(e => {
    const [, num] = e.episodeId.split('?ep=')
    return num === epNum
  }) || episodes[0]

  const epNum2 = currentEp?.number || 1
  const embedUrl = `https://cdn.4animo.xyz/api/embed/hd-1/ani/${animeId}/${epNum2}/${lang}?k=1&autoPlay=1&skipIntro=1&skipOutro=1`

  const currentIdx = episodes.findIndex(e => e.episodeId === currentEp?.episodeId)
  const prevEp = currentIdx > 0 ? episodes[currentIdx - 1] : null
  const nextEp = currentIdx < episodes.length - 1 ? episodes[currentIdx + 1] : null

  const desc = info.description || ''

  return (
    <div id="main-wrapper" data-page="movie_watch">
      <div id="ani_detail">
        <div className="ani_detail-stage">
          <div className="container">
            <div className="anis-cover-wrap">
              <div className="anis-cover" style={{ backgroundImage: `url('${info.poster}')` }} />
            </div>
            <div className="anis-watch-wrap">
              <div className="prebreadcrumb">
                <nav aria-label="breadcrumb">
                  <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link href="/">Home</Link></li>
                    <li className="breadcrumb-item"><Link href="/anime">Anime</Link></li>
                    <li className="breadcrumb-item">
                      <Link href={`/anime/${animeId}`}>{info.name}</Link>
                    </li>
                  </ol>
                </nav>
              </div>

              <div className="anis-watch anis-watch-tv">
                {/* Episode list */}
                <div id="episodes-content">
                  <div className="seasons-block seasons-block-max">
                    <div id="detail-ss-list" className="detail-seasons">
                      <div className="detail-infor-content">
                        <div className="ss-choice">
                          <div className="ssc-list">
                            <div id="ssc-list" className="ssc-button">
                              <div className="ssc-label">List of episodes:</div>
                            </div>
                          </div>
                          <div className="clearfix" />
                        </div>
                        <div id="episodes-page-1" className="ss-list ss-list-min" data-page="1" style={{ display: 'block' }}>
                          {episodes.map(ep => (
                            <Link
                              key={ep.episodeId}
                              href={`/watch/${ep.episodeId}`}
                              className={`ssl-item ep-item${ep.episodeId === currentEp?.episodeId ? ' active' : ''}`}
                              title={`Episode ${ep.number}: ${ep.title}`}
                            >
                              <div className="ssli-order">{ep.number}</div>
                              <div className="ssli-detail">
                                <div className="ep-name dynamic-name">{ep.title}</div>
                              </div>
                              <div className="ssli-btn">
                                <div className="btn btn-circle"><i className="fas fa-play" /></div>
                              </div>
                              <div className="clearfix" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="clearfix" />
                  </div>
                </div>

                {/* Player */}
                <div className="watch-player">
                  <div className="player-frame">
                    <div className="loading-relative loading-box" id="embed-loading" style={{ display: 'none' }}>
                      <div className="loading">
                        <div className="span1" /><div className="span2" /><div className="span3" />
                      </div>
                    </div>
                    <iframe
                      id="player-iframe"
                      src={embedUrl}
                      frameBorder="0"
                      scrolling="no"
                      allow="accelerometer;autoplay;encrypted-media;gyroscope;picture-in-picture"
                      allowFullScreen
                      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                    />
                  </div>

                  <div className="player-controls">
                    <div className="pc-item pc-resize">
                      <a href="javascript:;" id="media-resize" className="btn btn-sm">
                        <i className="fas fa-expand mr-1" />Expand
                      </a>
                    </div>
                    <div className="pc-item pc-toggle pc-light">
                      <div id="turn-off-light" className="toggle-basic">
                        <span className="tb-name"><i className="fas fa-lightbulb mr-2" />Light</span>
                        <span className="tb-result" />
                      </div>
                    </div>
                    <div className="pc-right">
                      {prevEp && (
                        <div className="pc-item pc-control block-prev">
                          <Link className="btn btn-sm btn-prev" href={`/watch/${prevEp.episodeId}`}>
                            <i className="fas fa-backward mr-2" />Prev
                          </Link>
                        </div>
                      )}
                      {nextEp && (
                        <div className="pc-item pc-control block-next">
                          <Link className="btn btn-sm btn-next" href={`/watch/${nextEp.episodeId}`}>
                            Next<i className="fas fa-forward ml-2" />
                          </Link>
                        </div>
                      )}
                    </div>
                    <div className="clearfix" />
                  </div>

                  {/* Server selector */}
                  <div className="player-servers">
                    <div id="servers-content">
                      <div className="ps_-status">
                        <div className="content">
                          <div className="server-notice">
                            <strong>Currently watching <b>Episode {currentEp?.number}</b></strong> Switch to alternate servers in case of error.
                          </div>
                        </div>
                      </div>
                      <div className="ps_-block ps_-block-sub servers-mixed">
                        <div className="ps__-title"><i className="fas fa-server mr-2" />SERVERS:</div>
                        <div className="ps__-list">
                          <div className="item">
                            <a id="sub-server" href="javascript:void(0)" className={`btn btn-server${lang === 'sub' ? ' active' : ''}`} data-lang="sub">SUB</a>
                          </div>
                          <div className="item">
                            <a id="dub-server" href="javascript:void(0)" className={`btn btn-server${lang === 'dub' ? ' active' : ''}`} data-lang="dub">DUB</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Next Episode Airing — below player, full width */}
              {extra.nextAiring && (
                <NextAiringCountdown
                  episode={extra.nextAiring.episode}
                  airingAt={extra.nextAiring.airingAt}
                />
              )}

              {/* Anime info panel */}
              <div className="anis-watch-detail">
                <div className="anis-content">
                  <div className="anisc-poster">
                    <div className="film-poster">
                      <img src={info.poster} className="film-poster-img" alt={info.name} />
                    </div>
                  </div>
                  <div className="anisc-detail">
                    <h2 className="film-name">
                      <Link href={`/anime/${animeId}`} className="text-white dynamic-name" data-jname={info.name}>{info.name}</Link>
                    </h2>
                    <div className="film-stats">
                      <div className="tac tick-item tick-quality">HD</div>
                      <div className="tac tick-item tick-dub">{lang.toUpperCase()}</div>
                      <span className="dot" />
                      <span className="item">{moreInfo?.status || 'Unknown'}</span>
                    </div>
                    <WatchControls lang={lang} desc={desc} />
                    <div className="film-buttons mt-3">
                      <Link href={`/anime/${animeId}`} className="btn btn-sm btn-primary btn-radius">
                        <i className="fas fa-info-circle mr-2" />View Details
                      </Link>
                    </div>
                  </div>
                  <div className="clearfix" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div id="main-content">

          {/* Related Anime */}
          {extra.related.length > 0 && (
            <section className="block_area" style={{ clear: 'both', display: 'block', width: '100%' }}>
              <div className="block_area-header">
                <div className="bah-heading"><h2 className="cat-heading">Related Anime</h2></div>
              </div>
              <div className="block_area-content film_list film_list-grid">
                <div className="film_list-wrap">
                  {extra.related.map((a: any) => (
                    <div key={a.id} style={{ position: 'relative' }}>
                      <AnimeCard anime={a} />
                      <div style={{
                        position: 'absolute', top: 8, left: 8,
                        background: '#cae962', color: '#111',
                        fontSize: 10, fontWeight: 700,
                        padding: '2px 6px', borderRadius: 3, zIndex: 10,
                        textTransform: 'uppercase',
                      }}>{a.relationType}</div>
                    </div>
                  ))}
                </div>
                <div className="clearfix" />
              </div>
            </section>
          )}

          {/* Recommended For You */}
          {extra.recommended.length > 0 && (
            <section className="block_area" style={{ clear: 'both', display: 'block', width: '100%' }}>
              <div className="block_area-header">
                <div className="bah-heading"><h2 className="cat-heading">Recommended For You</h2></div>
              </div>
              <div className="block_area-content film_list film_list-grid">
                <div className="film_list-wrap">
                  {extra.recommended.map((a: any) => (
                    <AnimeCard key={a.id} anime={a} />
                  ))}
                </div>
                <div className="clearfix" />
              </div>
            </section>
          )}

        </div>
        <Sidebar />
        <div className="clearfix" />
      </div>

      <WatchControls lang={lang} desc={desc} />
    </div>
  )
}
