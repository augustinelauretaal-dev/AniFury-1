'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'

interface ScheduleAnime {
  id: string
  name: string
  jname: string
  episode: number
  airingAt: number
  time: string
}

function buildDates() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return {
      dateStr: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      monthDay: d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
    }
  })
}

export default function ScheduleSection() {
  const dates = buildDates()
  const [activeDate, setActiveDate] = useState(dates[0].dateStr)
  const [schedule, setSchedule] = useState<ScheduleAnime[]>([])
  const [loading, setLoading] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const [offset, setOffset] = useState(0)
  const visibleCount = 5
  const swiperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setLoading(true)
    setShowAll(false)
    fetch(`/api/schedule?date=${activeDate}`)
      .then(r => r.json())
      .then(data => { setSchedule(data); setLoading(false) })
      .catch(() => { setSchedule([]); setLoading(false) })
  }, [activeDate])

  const maxOffset = Math.max(0, dates.length - visibleCount)
  const visibleDates = dates.slice(offset, offset + visibleCount)
  const visible = showAll ? schedule : schedule.slice(0, 7)

  return (
    <section className="block_area block_area_sidebar block_area-schedule schedule-full">
      <div className="block_area-header">
        <div className="float-left bah-heading mr-4">
          <h2 className="cat-heading">Estimated Schedule</h2>
        </div>
        <div className="float-left bah-time">
          <span className="current-time"><Clock /></span>
        </div>
        <div className="clearfix" />
      </div>
      <div className="block_area-content">
        <div className="table_schedule">
          <div className="table_schedule-date" style={{ position: 'relative', padding: '20px 50px' }}>
            <div ref={swiperRef} style={{ display: 'flex', gap: 10, overflow: 'hidden' }}>
              {visibleDates.map(d => (
                <div
                  key={d.dateStr}
                  className="day-item"
                  style={{ flex: `0 0 calc(${100 / visibleCount}% - 8px)`, cursor: 'pointer' }}
                  onClick={() => setActiveDate(d.dateStr)}
                >
                  <div className={`tsd-item${d.dateStr === activeDate ? ' active' : ''}`}>
                    <span>{d.dayName}</span>
                    <div className="date">{d.monthDay}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="ts-navigation">
              <button
                className="btn tsn-prev"
                aria-label="Previous slide"
                onClick={() => setOffset(o => Math.max(0, o - 1))}
                disabled={offset === 0}
              >
                <i className="fas fa-angle-left" />
              </button>
              <button
                className="btn tsn-next"
                aria-label="Next slide"
                onClick={() => setOffset(o => Math.min(maxOffset, o + 1))}
                disabled={offset >= maxOffset}
              >
                <i className="fas fa-angle-right" />
              </button>
            </div>
          </div>
          <div className="clearfix" />

          {loading ? (
            <div style={{ padding: 30, textAlign: 'center', color: '#aaa' }}>Loading...</div>
          ) : schedule.length === 0 ? (
            <div style={{ padding: 30, textAlign: 'center', color: '#aaa' }}>No anime scheduled for this day.</div>
          ) : (
            <>
              <ul className="ulclear table_schedule-list">
                {visible.map(anime => (
                  <li key={`${anime.id}-${anime.episode}`}>
                    <Link href={`/anime/${anime.id}`} className="tsl-link">
                      <div className="time">{anime.time}</div>
                      <div className="film-detail">
                        <h3 className="film-name dynamic-name" data-jname={anime.jname}>{anime.name}</h3>
                        <div className="fd-play">
                          <button type="button" className="btn btn-sm btn-play">
                            <i className="fas fa-play mr-2" />Episode {anime.episode}
                          </button>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              {schedule.length > 7 && (
                <button
                  className={`btn btn-sm btn-block btn-showmore${showAll ? ' active' : ''}`}
                  onClick={() => setShowAll(v => !v)}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function Clock() {
  const [display, setDisplay] = useState('')

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    const tick = () => {
      const now = new Date()
      const h = now.getHours() % 12 || 12
      const m = String(now.getMinutes()).padStart(2, '0')
      const s = String(now.getSeconds()).padStart(2, '0')
      const ampm = now.getHours() >= 12 ? 'PM' : 'AM'
      const date = now.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })
      setDisplay(`(${tz}) ${date} ${String(h).padStart(2, '0')}:${m}:${s} ${ampm}`)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return <>{display}</>
}
