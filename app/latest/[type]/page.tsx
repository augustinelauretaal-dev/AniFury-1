import { getCategory, getHome } from '@/lib/api'
import { config } from '@/lib/config'
import AnimeCard from '@/components/AnimeCard'
import Sidebar from '@/components/Sidebar'
import Link from 'next/link'
import type { Metadata } from 'next'

interface Props {
  params: Promise<{ type: string }>
  searchParams: Promise<{ page?: string }>
}

const MAP: Record<string, string> = {
  subbed: 'subbed-anime',
  dubbed: 'dubbed-anime',
  chinese: 'chinese-anime',
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params
  return { title: `Latest ${type} - ${config.title}` }
}

export default async function LatestPage({ params, searchParams }: Props) {
  const { type } = await params
  const sp = await searchParams
  const page = parseInt(sp.page || '1')
  const category = MAP[type] || type

  let data: any = { animes: [], totalPages: 1 }
  let top10: any = undefined
  try {
    ;[data, { top10Animes: top10 }] = await Promise.all([
      getCategory(category, page),
      getHome().then(h => ({ top10Animes: h.top10Animes })),
    ])
  } catch {}

  const totalPages = data.totalPages
  const label = type.charAt(0).toUpperCase() + type.slice(1)

  // Build page window: show up to 5 pages around current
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
              <h2 className="cat-heading">Latest {label}</h2>
            </div>
            <div className="block_area-content film_list film_list-grid">
              <div className="film_list-wrap">
                {data.animes?.map((a: any) => <AnimeCard key={a.id} anime={a} />)}
              </div>
            </div>
          </div>
        </div>
        {totalPages > 1 && (
          <div className="pre-pagination mt-4" style={{ clear: 'both', width: '75%', float: 'left', display: 'flex', justifyContent: 'center' }}>
            <nav>
              <ul className="pagination pagination-lg">
                <li className={`page-item${page <= 1 ? ' disabled' : ''}`}>
                  <Link className="page-link" href={`?page=${page - 1}`}>« Prev</Link>
                </li>
                {start > 1 && (
                  <>
                    <li className="page-item"><Link className="page-link" href="?page=1">1</Link></li>
                    {start > 2 && <li className="page-item disabled"><span className="page-link">…</span></li>}
                  </>
                )}
                {pages.map(p => (
                  <li key={p} className={`page-item${p === page ? ' active' : ''}`}>
                    <Link className="page-link" href={`?page=${p}`}>{p}</Link>
                  </li>
                ))}
                {end < totalPages && (
                  <>
                    {end < totalPages - 1 && <li className="page-item disabled"><span className="page-link">…</span></li>}
                    <li className="page-item"><Link className="page-link" href={`?page=${totalPages}`}>{totalPages}</Link></li>
                  </>
                )}
                <li className={`page-item${page >= totalPages ? ' disabled' : ''}`}>
                  <Link className="page-link" href={`?page=${page + 1}`}>Next »</Link>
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
