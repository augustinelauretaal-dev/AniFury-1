'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { config } from '@/lib/config'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const router = useRouter()
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  // Live search debounce
  useEffect(() => {
    if (keyword.trim().length < 2) { setSuggestions([]); setShowSuggestions(false); return }
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(keyword.trim())}`)
        const data = await res.json()
        setSuggestions(data.slice(0, 6))
        setShowSuggestions(true)
      } catch { setSuggestions([]) }
    }, 350)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [keyword])

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!keyword.trim()) return
    setShowSuggestions(false)
    router.push(`/search?keyword=${encodeURIComponent(keyword.trim())}`)
  }

  return (
    <>
      {/* Sidebar */}
      <div id="sidebar_menu" className={menuOpen ? 'active' : ''}>
        <button className="btn btn-radius btn-sm btn-secondary toggle-sidebar" onClick={() => setMenuOpen(false)}>
          <i className="fas fa-angle-left mr-2" />Close menu
        </button>
        <div className="sb-setting">
          <div className="header-setting">
            <div className="hs-toggles">
              <Link href="/popular" className="hst-item">
                <div className="hst-icon"><i className="fas fa-star" /></div>
                <div className="name"><span>Popular</span></div>
              </Link>
            </div>
          </div>
        </div>
        <ul className="nav sidebar_menu-list">
          <li className="nav-item active">
            <Link className="nav-link" href="/"><i className="fas fa-home" /> Home</Link>
          </li>
          <li className="nav-item">
            <div className="nav-link"><strong><i className="fa fa-angle-down" /> Types</strong></div>
            <div className="sidebar_menu-sub show">
              <ul className="nav sub-menu color-list">
                <li className="nav-item"><Link className="nav-link" href="/type/movies">Movies</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/type/tv-series">TV Series</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/type/ova">OVA</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/type/ona">ONA</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/type/special">Special</Link></li>
              </ul>
            </div>
          </li>
          <li className="nav-item">
            <div className="nav-link"><strong><i className="fa fa-angle-down" /> Status</strong></div>
            <div className="sidebar_menu-sub show">
              <ul className="nav sub-menu color-list">
                <li className="nav-item"><Link className="nav-link" href="/status/completed">Completed</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/status/ongoing">Ongoing</Link></li>
              </ul>
            </div>
          </li>
          <li className="nav-item">
            <div className="nav-link"><strong><i className="fa fa-angle-down" /> Latest</strong></div>
            <div className="sidebar_menu-sub show">
              <ul className="nav sub-menu color-list">
                <li className="nav-item"><Link className="nav-link" href="/latest/subbed">Subbed</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/latest/dubbed">Dubbed</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/latest/chinese">Chinese</Link></li>
              </ul>
            </div>
          </li>
          <li className="nav-item">
            <div className="nav-link"><strong><i className="fa fa-angle-down" /> Other</strong></div>
            <div className="sidebar_menu-sub show">
              <ul className="nav sub-menu color-list">
                <li className="nav-item"><Link className="nav-link" href="/popular">Popular</Link></li>
                <li className="nav-item"><Link className="nav-link" href="/new-season">New Season</Link></li>
              </ul>
            </div>
          </li>
        </ul>
      </div>

      {/* Header */}
      <div id="header">
        <div className="container">
          <div id="mobile_menu" onClick={() => setMenuOpen(!menuOpen)}><i className="fa fa-bars" /></div>

          <Link href="/" id="logo" title={config.title}>
            <Image src="/images/logo_zoro.png" alt={config.title} width={120} height={40} style={{ width: 'auto', height: 40 }} loading="eager" priority />
          </Link>

          <div id="search" className={searchOpen ? 'active' : ''} ref={searchRef}>
            <div className="search-content">
              <form onSubmit={handleSubmit} autoComplete="off">
                <input
                  type="text"
                  className="form-control search-input"
                  name="keyword"
                  id="searching"
                  placeholder="Search anime..."
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                />
                <button type="submit" className="search-icon"><i className="fas fa-search" /></button>
              </form>

              {/* Live suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <ul className="search-result-pop active">
                  {suggestions.map((a: any) => (
                    <li key={a.id} className="nav-item" onClick={() => {
                      setShowSuggestions(false)
                      setKeyword('')
                      router.push(`/anime/${a.id}`)
                    }}>
                      <div className="film-poster">
                        <img src={a.poster} alt={a.name} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div className="srp-detail">
                        <div className="film-name">{a.name}</div>
                        <div className="alias-name">{a.jname}</div>
                        <div className="film-infor">
                          <span>{a.type}</span>
                          {a.episodes?.sub != null && <span> · Sub {a.episodes.sub}</span>}
                        </div>
                      </div>
                    </li>
                  ))}
                  <li className="nav-bottom" onClick={handleSubmit as any} style={{ cursor: 'pointer' }}>
                    View all results for &quot;{keyword}&quot;
                  </li>
                </ul>
              )}
            </div>
          </div>

          <div className="header-group">
            <div className="zoro-group">
              <div className="zrg-list">
                <div className="item">
                  <button
                    className="zr-social-button"
                    title="Share this site"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: config.title, url: window.location.href })
                      } else {
                        navigator.clipboard.writeText(window.location.href)
                        alert('Link copied to clipboard!')
                      }
                    }}
                    style={{ cursor: 'pointer', border: 0, background: 'rgba(255,255,255,0.1)', color: '#a90100' }}
                  >
                    <i className="fas fa-share-alt" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="header-setting">
            <div className="hs-toggles">
              <Link href="/anime" className="hst-item">
                <div className="hst-icon"><i className="fas fa-list" /></div>
                <div className="name"><span>Anime</span></div>
              </Link>
              <Link href="/popular" className="hst-item">
                <div className="hst-icon"><i className="fas fa-star" /></div>
                <div className="name"><span>Popular</span></div>
              </Link>
              <Link href="/type/movies" className="hst-item">
                <div className="hst-icon"><i className="fas fa-film" /></div>
                <div className="name"><span>Movie</span></div>
              </Link>
            </div>
          </div>

          <div id="pick_menu">
            <div className="pick_menu-ul">
              <ul className="ulclear">
                <li className="pmu-item pmu-item-home">
                  <a className="pmu-item-icon" href="/" title="Home">
                    <img src="/images/pick-home.svg" alt="Home" />
                  </a>
                </li>
                <li className="pmu-item pmu-item-movies">
                  <a className="pmu-item-icon" href="/type/movies" title="Movies">
                    <img src="/images/pick-movies.svg" alt="Movies" />
                  </a>
                </li>
                <li className="pmu-item pmu-item-show">
                  <a className="pmu-item-icon" href="/type/tv-series" title="TV Series">
                    <img src="/images/pick-show.svg" alt="TV Series" />
                  </a>
                </li>
                <li className="pmu-item pmu-item-popular">
                  <a className="pmu-item-icon" href="/popular" title="Most Popular">
                    <img src="/images/pick-popular.svg" alt="Most Popular" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div id="header_right">
            <div id="user-slot">
              <div className="header_right-user">
                <a href="/user/login" className="btn-user btn btn-sm btn-primary btn-login"><i className="fa-solid fa-user" /></a>
              </div>
            </div>
          </div>

          <div id="mobile_search" onClick={() => setSearchOpen(!searchOpen)}><i className="fa fa-search" /></div>
          <div className="clearfix" />
        </div>
      </div>

      {/* Overlay */}
      {menuOpen && (
        <div id="sidebar_menu_bg" className="active" onClick={() => setMenuOpen(false)} />
      )}

      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta2/css/all.min.css" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/4.4.1/css/bootstrap.min.css" />
      <link rel="stylesheet" href="/css/style.css" />
      <link rel="stylesheet" href="/css/min.css" />
      <link rel="stylesheet" href="/css/jquery-ui.css" />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/Swiper/10.0.4/swiper-bundle.min.js" />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js" />
      <script src="https://maxcdn.bootstrapcdn.com/bootstrap/4.1.3/js/bootstrap.bundle.min.js" />
      <script src="https://cdn.jsdelivr.net/npm/js-cookie@rc/dist/js.cookie.min.js" />
      <script src="https://code.jquery.com/ui/1.12.1/jquery-ui.js" />
    </>
  )
}
