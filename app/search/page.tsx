import { searchAnime, getHome } from '@/lib/api'
import { config } from '@/lib/config'
import AnimeCard from '@/components/AnimeCard'
import Sidebar from '@/components/Sidebar'
import Link from 'next/link'
import type { Metadata } from 'next'

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ keyword?: string }> }): Promise<Metadata> {
  const sp = await searchParams
  return { title: `Search: ${sp.keyword || ''} - ${config.title}` }
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ keyword?: string; page?: string }> }) {
  const sp = await searchParams
  const keyword = sp.keyword || ''
  const page = parseInt(sp.page || '1')

  let data: any = { animes: [], totalPages: 1 }
  let top10: any = undefined
  try {
    const [searchResult, homeData] = await Promise.all([
      keyword ? searchAnime(keyword, page) : Promise.resolve({ animes: [], totalPages: 1 }),
      getHome(),
    ])
    data = searchResult
    top10 = homeData.top10Animes
  } catch {}

  const totalPages = data.totalPages
  const delta = 2
  const start = Math.max(1, page - delta)
  const end = Math.min(totalPages, page + delta)
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i)

  return (
    <div id="main-wrapper">
      <div className="container">
        <Sidebar top10={top10} />
        <div id="main-content">
          <div className="block_area">
            <div className="block_area-header">
              <h2 className="cat-heading">
                {keyword ? `Search results for "${keyword}"` : 'Search Anime'}
              </h2>
            </div>
            {data.animes.length === 0 && keyword && (
              <p style={{ color: '#aaa' }}>No results found for &quot;{keyword}&quot;</p>
            )}
            <div className="block_area-content film_list film_list-grid">
              <div className="film_list-wrap">
                {data.animes.map((a: any) => <AnimeCard key={a.id} anime={a} />)}
              </div>
            </div>
          </div>
        </div>
        {totalPages > 1 && (
          <div className="pre-pagination mt-4" style={{ clear: 'both', width: '75%', float: 'left', display: 'flex', justifyContent: 'center' }}>
            <nav>
              <ul className="pagination pagination-lg">
                <li className={`page-item${page <= 1 ? ' disabled' : ''}`}>
                  <Link className="page-link" href={`/search?keyword=${encodeURIComponent(keyword)}&page=${page - 1}`}>« Prev</Link>
                </li>
                {start > 1 && (
                  <>
                    <li className="page-item"><Link className="page-link" href={`/search?keyword=${encodeURIComponent(keyword)}&page=1`}>1</Link></li>
                    {start > 2 && <li className="page-item disabled"><span className="page-link">…</span></li>}
                  </>
                )}
                {pages.map(p => (
                  <li key={p} className={`page-item${p === page ? ' active' : ''}`}>
                    <Link className="page-link" href={`/search?keyword=${encodeURIComponent(keyword)}&page=${p}`}>{p}</Link>
                  </li>
                ))}
                {end < totalPages && (
                  <>
                    {end < totalPages - 1 && <li className="page-item disabled"><span className="page-link">…</span></li>}
                    <li className="page-item"><Link className="page-link" href={`/search?keyword=${encodeURIComponent(keyword)}&page=${totalPages}`}>{totalPages}</Link></li>
                  </>
                )}
                <li className={`page-item${page >= totalPages ? ' disabled' : ''}`}>
                  <Link className="page-link" href={`/search?keyword=${encodeURIComponent(keyword)}&page=${page + 1}`}>Next »</Link>
                </li>
              </ul>
            </nav>
          </div>
        )}
        <div className="clearfix" />
      </div>
    </div>
  )
}
