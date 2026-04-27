import { getHome } from '@/lib/api'
import { config } from '@/lib/config'
import AnimeCard from '@/components/AnimeCard'
import Sidebar from '@/components/Sidebar'
import ScheduleSection from '@/components/ScheduleSection'
import SpotlightSlider from '@/components/SpotlightSlider'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: `${config.title} #1 Watch High Quality Anime Online Without Ads`,
}

export default async function HomePage() {
  let data: any = null
  try {
    data = await getHome()
  } catch (e: any) {
    return <div style={{ padding: 40, color: '#fff' }}>API Error: {e?.message || 'Unknown error'}</div>
  }

  const {
    spotlightAnimes = [],
    trendingAnimes = [],
    latestEpisodeAnimes = [],
    topAiringAnimes = [],
    mostPopularAnimes = [],
    mostFavoriteAnimes = [],
    latestCompletedAnimes = [],
    top10Animes,
  } = data

  return (
    <>
      <SpotlightSlider animes={spotlightAnimes} />

      {/* Trending */}
      {trendingAnimes.length > 0 && (
        <div id="anime-trending">
          <div className="container">
            <section className="block_area block_area_trending">
              <div className="block_area-header">
                <div className="bah-heading"><h2 className="cat-heading">Trending</h2></div>
                <div className="clearfix" />
              </div>
              <div className="block_area-content">
                <div className="trending-list" id="trending-home" style={{ height: 'auto', opacity: 1, paddingRight: 50 }}>
                  <div style={{ display: 'flex', gap: 0, overflowX: 'auto', scrollbarWidth: 'none' }}>
                    {trendingAnimes.slice(0, 10).map((anime: any, i: number) => (
                      <div key={anime.id} style={{ flex: '0 0 10%', minWidth: 0 }}>
                        <div className="item" style={{ paddingBottom: '115%', position: 'relative' }}>
                          <div className="number">
                            <span>{i + 1 <= 9 ? `0${i + 1}` : i + 1}</span>
                            <div className="film-title dynamic-name" data-jname={anime.jname}>{anime.name}</div>
                          </div>
                          <a href={`/anime/${anime.id}`} className="film-poster" title={anime.name}>
                            <img src={anime.poster} className="film-poster-img" alt={anime.name} />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Featured blocks */}
      <div id="anime-featured">
        <div className="container">
          <div className="anif-blocks">
            <div className="row">
              {[
                { title: 'Top Airing', list: topAiringAnimes, cls: 'anif-block-01', href: '/status/ongoing' },
                { title: 'Most Popular', list: mostPopularAnimes, cls: 'anif-block-03', href: '/popular' },
                { title: 'Most Favorite', list: mostFavoriteAnimes, cls: 'anif-block-02', href: '/popular' },
                { title: 'Latest Completed', list: latestCompletedAnimes, cls: 'anif-block-02', href: '/status/completed' },
              ].map(({ title, list, cls, href }) => (
                <div key={title} className="col-xl-3 col-lg-6 col-md-6 col-sm-12 col-xs-12">
                  <div className={`anif-block ${cls}`}>
                    <div className="anif-block-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{title}</span>
                      <Link href={href} style={{ fontSize: 12, color: '#aaaaaa', fontWeight: 400 }}>View more <i className="fas fa-angle-right" /></Link>
                    </div>
                    <div className="anif-block-ul">
                      <ul className="ulclear">
                        {list.slice(0, 5).map((anime: any) => (
                          <li key={anime.id}>
                            <div className="film-poster item-qtip" data-id={anime.id}>
                              <Link href={`/anime/${anime.id}`}>
                                <img src={anime.poster} className="film-poster-img" alt={anime.name} />
                              </Link>
                            </div>
                            <div className="film-detail">
                              <h3 className="film-name">
                                <Link href={`/anime/${anime.id}`} data-jname={anime.jname}>{anime.name}</Link>
                              </h3>
                              <div className="fd-infor">
                                <span className="fdi-item">{anime.type}</span>
                                {anime.episodes?.sub != null && (
                                  <><span className="dot" /><span className="fdi-item">Sub {anime.episodes.sub}</span></>
                                )}
                              </div>
                            </div>
                            <div className="clearfix" />
                          </li>
                        ))}
                      </ul>
                      <div className="clearfix" />
                    </div>
                  </div>
                </div>
              ))}
              <div className="clearfix" />
            </div>
          </div>
        </div>
      </div>

      {/* Main content + sidebar */}
      <div id="main-wrapper">
        <div className="container">
          <div id="main-content">
            {/* Latest Episodes */}
            <section className="block_area block_area_home">
              <div className="block_area-header">
                <div className="float-left bah-heading mr-4">
                  <h2 className="cat-heading">Latest Episode</h2>
                </div>
                <div className="float-right viewmore">
                  <Link className="btn" href="/latest/subbed">View more<i className="fas fa-angle-right ml-2" /></Link>
                </div>
                <div className="clearfix" />
              </div>
              <div className="tab-content">
                <div className="block_area-content block_area-list film_list film_list-grid">
                  <div className="film_list-wrap">
                    {latestEpisodeAnimes.slice(0, 24).map((anime: any) => (
                      <AnimeCard key={anime.id} anime={anime} />
                    ))}
                  </div>
                  <div className="clearfix" />
                </div>
              </div>
            </section>

            <ScheduleSection />
          </div>

          <Sidebar top10={top10Animes} />
          <div className="clearfix" />
        </div>
      </div>
    </>
  )
}
