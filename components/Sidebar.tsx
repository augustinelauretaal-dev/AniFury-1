'use client'
import Link from 'next/link'
import { useState } from 'react'
import type { Anime } from '@/lib/api'

const GENRES = [
  'Action','Adventure','Cars','Comedy','Dementia','Demons','Drama','Ecchi',
  'Fantasy','Game','Harem','Historical','Horror','Josei','Kids','Magic',
  'Martial Arts','Mecha','Military','Music','Mystery','Parody','Police',
  'Psychological','Romance','Samurai','School','Sci-Fi','Seinen','Shoujo',
  'Shoujo Ai','Shounen','Shounen Ai','Slice of Life','Space','Sports',
  'Super Power','Supernatural','Thriller','Vampire','Yaoi','Yuri',
]

function GenreList() {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? GENRES : GENRES.slice(0, 24)
  return (
    <div className="cbox cbox-genres">
      <ul className="ulclear color-list sb-genre-list">
        {visible.map(g => (
          <li key={g} className="nav-item">
            <a className="nav-link" href={`/genre/${g.toLowerCase().replace(/ /g, '+')}`}>{g}</a>
          </li>
        ))}
      </ul>
      <div className="clearfix" />
      <button
        className={`btn btn-sm btn-block btn-showmore mt-2${expanded ? ' active' : ''}`}
        onClick={() => setExpanded(v => !v)}
      />
    </div>
  )
}

function Top10List({ animes }: { animes: Anime[] }) {
  return (
    <ul className="ulclear">
      {animes.slice(0, 10).map((a, i) => (
        <li key={a.id} className={i < 3 ? 'item-top' : ''}>
          <div className="film-number"><span>{i + 1}</span></div>
          <div className="film-poster">
            <img src={a.poster} className="film-poster-img" alt={a.name} title={a.name} />
          </div>
          <div className="film-detail">
            <h3 className="film-name">
              <Link href={`/anime/${a.id}`} data-jname={a.jname}>{a.name}</Link>
            </h3>
            <div className="fd-infor">
              <span className="fdi-item">
                {a.episodes?.sub != null ? `Sub ${a.episodes.sub}` : ''}
                {a.episodes?.dub != null ? ` | Dub ${a.episodes.dub}` : ''}
              </span>
            </div>
          </div>
          <div className="clearfix" />
        </li>
      ))}
    </ul>
  )
}

export default function Sidebar({ top10 }: { top10?: { today: Anime[]; week: Anime[]; month: Anime[] } }) {
  return (
    <div id="main-sidebar">
      <section className="block_area block_area_sidebar block_area-genres">
        <div className="block_area-header">
          <div className="float-left bah-heading mr-4">
            <h2 className="cat-heading">Genres</h2>
          </div>
          <div className="clearfix" />
        </div>
        <div className="block_area-content">
          <GenreList />
        </div>
      </section>

      {top10 && (
        <section className="block_area block_area_sidebar block_area-realtime">
          <div className="block_area-header">
            <div className="float-left bah-heading mr-2">
              <h2 className="cat-heading">Top 10 Anime</h2>
            </div>
            <div className="float-right bah-tab-min">
              <ul className="nav nav-pills nav-fill nav-tabs anw-tabs">
                <li className="nav-item"><a data-toggle="tab" href="#today" className="nav-link active">Today</a></li>
                <li className="nav-item"><a data-toggle="tab" href="#week" className="nav-link">Week</a></li>
                <li className="nav-item"><a data-toggle="tab" href="#month" className="nav-link">Month</a></li>
              </ul>
            </div>
            <div className="clearfix" />
          </div>
          <div className="block_area-content">
            <div className="cbox cbox-list cbox-realtime">
              <div className="cbox-content">
                <div className="tab-content">
                  <div id="today" className="anif-block-ul anif-block-chart tab-pane active">
                    <Top10List animes={top10.today} />
                  </div>
                  <div id="week" className="anif-block-ul anif-block-chart tab-pane">
                    <Top10List animes={top10.week} />
                  </div>
                  <div id="month" className="anif-block-ul anif-block-chart tab-pane">
                    <Top10List animes={top10.month} />
                  </div>
                  <div className="clearfix" />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
