import { config } from '@/lib/config'
import AnimeCard from '@/components/AnimeCard'
import Sidebar from '@/components/Sidebar'
import Link from 'next/link'
import type { Metadata } from 'next'

const ANILIST = 'https://graphql.anilist.co'
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

interface Props {
  params: Promise<{ letter: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { letter } = await params
  return { title: `Anime List - ${letter.toUpperCase()} - ${config.title}` }
}

async function getByLetter(letter: string, page: number) {
  const query = `query ($search: String, $page: Int) {
    Page(page: $page, perPage: 20) {
      pageInfo { lastPage }
      media(search: $search, type: ANIME, isAdult: false, sort: TITLE_ROMAJI) {
        id title { romaji english native } coverImage { large } format episodes
      }
    }
  }`
  const res = await fetch(ANILIST, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { search: letter, page } }),
    next: { revalidate: 3600 },
  })
  const json = await res.json()
  const media = json.data?.Page?.media || []
  const totalPages = json.data?.Page?.pageInfo?.lastPage || 1
  return {
    animes: media.map((m: any) => ({
      id: String(m.id),
      name: m.title.english || m.title.romaji,
      jname: m.title.native || '',
      poster: m.coverImage?.large || '/images/no_poster.jpg',
      type: m.format?.replace(/_/g, ' ') || 'TV',
      episodes: { sub: m.episodes ?? null, dub: null },
    })),
    totalPages,
  }
}

export default async function AzListPage({ params, searchParams }: Props) {
  const { letter } = await params
  const sp = await searchParams
  const page = parseInt(sp.page || '1')
  const upper = letter.toUpperCase()

  let data = { animes: [] as any[], totalPages: 1 }
  try { data = await getByLetter(upper, page) } catch {}

  return (
    <div id="main-wrapper">
      <div className="container">
        <div id="main-content">
          <div className="block_area">
            <div className="block_area-header">
              <h2 className="cat-heading">Anime List — {upper}</h2>
            </div>
            <div className="main-az mb-4">
              <ul className="ulclear az-list">
                <li><Link href="/anime">All</Link></li>
                {AZ.map(l => (
                  <li key={l} className={l === upper ? 'active' : ''}>
                    <Link href={`/az-list/${l}`}>{l}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="block_area-content film_list film_list-grid">
              <div className="film_list-wrap">
                {data.animes.map((a: any) => <AnimeCard key={a.id} anime={a} />)}
              </div>
            </div>
            {data.totalPages > 1 && (
              <div className="pre-pagination mt-4">
                <nav>
                  <ul className="pagination">
                    {Array.from({ length: Math.min(data.totalPages, 10) }, (_, i) => i + 1).map(p => (
                      <li key={p} className={`page-item${p === page ? ' active' : ''}`}>
                        <Link className="page-link" href={`?page=${p}`}>{p}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            )}
          </div>
        </div>
        <Sidebar />
        <div className="clearfix" />
      </div>
    </div>
  )
}
