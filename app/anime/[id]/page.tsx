import { getAnime, getEpisodes, getAnimeExtra } from '@/lib/api'
import { config } from '@/lib/config'
import Sidebar from '@/components/Sidebar'
import AnimeCard from '@/components/AnimeCard'
import Link from 'next/link'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  try {
    const data = await getAnime(id)
    const info = data.anime.info
    return {
      title: `${info.name} - ${config.title}`,
      description: info.description?.replace(/<[^>]*>/g, '').slice(0, 150),
      openGraph: { images: [info.poster] },
    }
  } catch {
    return { title: config.title }
  }
}

export default async function AnimeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let animeData: any, episodes: any[] = [], extra: any = { related: [], recommended: [], nextAiring: null }

  try {
    ;[animeData, episodes, extra] = await Promise.all([
      getAnime(id),
      getEpisodes(id),
      getAnimeExtra(id),
    ])
  } catch {
    return <div style={{ padding: 40, color: '#fff' }}>Anime not found.</div>
  }

  const info = animeData.anime.info
  const moreInfo = animeData.anime.moreInfo
  const firstEp = episodes[0]

  const infoRows = [
    { label: 'Japanese', value: moreInfo?.japanese },
    { label: 'Status', value: moreInfo?.status, href: moreInfo?.status === 'Finished Airing' ? '/status/completed' : '/status/ongoing' },
    { label: 'Aired', value: moreInfo?.aired },
    { label: 'Score', value: moreInfo?.score },
    { label: 'Studios', value: moreInfo?.studios?.join(', ') },
    { label: 'Episodes', value: info.stats?.episodes?.sub ?? info.stats?.episodes?.dub ?? 'Unknown' },
    { label: 'Type', value: info.stats?.type },
  ]
  return (
    <div id="main-wrapper" data-page="movie_info">
      <div id="ani_detail">
        <div className="ani_detail-stage">
          <div className="container">
            {/* Blurred banner background */}
            <div className="anis-cover-wrap">
              <div className="anis-cover" style={{ backgroundImage: `url('${info.poster}')` }} />
            </div>

            <div className="anis-content">
              {/* Poster */}
              <div className="anisc-poster">
                <div className="film-poster">
                  <img src={info.poster} className="film-poster-img" alt={info.name} />
                </div>
              </div>

              {/* Detail */}
              <div className="anisc-detail">
                <div className="prebreadcrumb">
                  <nav aria-label="breadcrumb">
                    <ol className="breadcrumb">
                      <li className="breadcrumb-item"><Link href="/">Home</Link></li>
                      <li className="breadcrumb-item"><Link href="/anime">Anime</Link></li>
                      <li className="breadcrumb-item active">{info.name}</li>
                    </ol>
                  </nav>
                </div>

                <h2 className="film-name">{info.name}</h2>

                {moreInfo?.japanese && (
                  <p style={{ color: '#aaa', fontSize: 13, margin: '-10px 0 15px', fontStyle: 'italic' }}>
                    {moreInfo.japanese}
                  </p>
                )}

                <div className="film-stats">
                  <div className="tac tick-item tick-quality">HD</div>
                  <span className="dot" />
                  <span className="item">{info.stats?.type || 'TV'}</span>
                  {info.stats?.episodes?.sub != null && (
                    <><span className="dot" /><span className="item">{info.stats.episodes.sub} Episodes</span></>
                  )}
                  {moreInfo?.score && (
                    <><span className="dot" /><i className="fas fa-star mr-1" style={{ color: '#f5c518', fontSize: 12 }} /><span className="item">{moreInfo.score}</span></>
                  )}
                </div>

                {/* Genres */}
                {moreInfo?.genres?.length > 0 && (
                  <div style={{ margin: '12px 0', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {moreInfo.genres.map((g: string) => (
                      <Link
                        key={g}
                        href={`/genre/${g.toLowerCase().replace(/ /g, '+')}`}
                        style={{
                          background: 'rgba(169,1,0,0.15)',
                          border: '1px solid rgba(169,1,0,0.4)',
                          color: '#a90100',
                          padding: '3px 10px',
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 500,
                        }}
                      >
                        {g}
                      </Link>
                    ))}
                  </div>
                )}

                <div className="film-buttons" style={{ marginTop: 20 }}>
                  {firstEp ? (
                    <Link href={`/watch/${firstEp.episodeId}`} className="btn btn-radius btn-primary btn-play mr-2">
                      <i className="fas fa-play mr-2" />Watch Now
                    </Link>
                  ) : (
                    <span className="btn btn-radius btn-primary disabled mr-2">Not Available</span>
                  )}
                  <Link href={`/watch/${firstEp?.episodeId || id}`} className="btn btn-radius btn-secondary">
                    <i className="fas fa-list mr-2" />Episodes ({episodes.length})
                  </Link>
                </div>

                <div className="film-description m-hide" style={{ marginTop: 20 }}>
                  <div className="text" style={{ fontSize: 13, lineHeight: '1.7em', color: '#ccc', fontWeight: 300 }}>
                    {info.description}
                  </div>
                </div>
              </div>

              {/* Info sidebar panel */}
              <div className="anisc-info-wrap">
                <div className="anisc-info">
                  {infoRows.filter(r => r.value).map(row => (
                    <div key={row.label} className="item item-title">
                      <span className="item-head">{row.label}:</span>
                      {row.href
                        ? <Link href={row.href} className="name">{String(row.value)}</Link>
                        : <span className="name">{String(row.value)}</span>
                      }
                    </div>
                  ))}
                  {moreInfo?.genres?.length > 0 && (
                    <div className="item item-list">
                      <span className="item-head">Genres:</span>
                      {moreInfo.genres.map((g: string) => (
                        <Link key={g} href={`/genre/${g.toLowerCase().replace(/ /g, '+')}`}>{g}</Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div id="main-content">

          {/* Episodes */}
          <section className="block_area">
            <div className="block_area-header">
              <div className="float-left bah-heading">
                <h2 className="cat-heading">
                  <i className="fas fa-play-circle mr-2" />Episodes
                  <span style={{ fontSize: 14, color: '#aaa', fontWeight: 400, marginLeft: 10 }}>({episodes.length})</span>
                </h2>
              </div>
              <div className="clearfix" />
            </div>
            <div className="block_area-content">
              <div style={{ background: '#2a2c31', padding: 15, borderRadius: 4 }}>
                <div className="ss-list ss-list-min" style={{ position: 'static', maxHeight: 300, overflow: 'auto', display: 'block', padding: 10 }}>
                  {episodes.map(ep => (
                    <Link
                      key={ep.episodeId}
                      href={`/watch/${ep.episodeId}`}
                      className="ssl-item ep-item"
                      title={`Episode ${ep.number}`}
                    >
                      <div className="ssli-order">{ep.number}</div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>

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

          {/* Recommended */}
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
    </div>
  )
}
