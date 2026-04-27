'use client'
import { useEffect, useState } from 'react'

export default function WatchControls({ lang, desc }: { lang: string; desc: string }) {
  const [expanded, setExpanded] = useState(false)
  const shortDesc = desc.slice(0, 200)
  const hasMore = desc.length > 200

  useEffect(() => {
    // Server SUB/DUB switching
    const buttons = document.querySelectorAll<HTMLElement>('.btn-server')
    buttons.forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault()
        const selectedLang = btn.dataset.lang || 'sub'
        buttons.forEach(b => b.classList.remove('active'))
        btn.classList.add('active')
        const tickDub = document.querySelector('.tick-dub')
        if (tickDub) tickDub.textContent = selectedLang.toUpperCase()
        const iframe = document.getElementById('player-iframe') as HTMLIFrameElement
        if (iframe) {
          const url = new URL(iframe.src)
          const pathParts = url.pathname.split('/')
          // Replace the type (sub/dub) in the path: /ani/{id}/{episode}/{type}
          pathParts[pathParts.length - 1] = selectedLang
          url.pathname = pathParts.join('/')
          iframe.src = url.toString()
        }
        const url = new URL(window.location.href)
        url.searchParams.set('lang', selectedLang)
        history.pushState({}, '', url.toString())
      })
    })

    // 4Animo player event listener
    const handleMessage = (event: MessageEvent) => {
      let data = event.data
      if (typeof data === 'string') {
        try { data = JSON.parse(data) } catch (e) { return }
      }
      if (data.event === 'complete') {
        console.log('Episode completed')
        // Handle auto-next episode logic here if needed
      }
      if (data.event === 'time') {
        console.log('Playback progress:', data.time, '/', data.duration, `(${data.percent}%)`)
        // Handle progress tracking here if needed
      }
      if (data.event === 'error') {
        console.error('Player error:', data)
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  return (
    <div className="film-description m-hide">
      <div className="text" style={{ fontSize: 13, lineHeight: '1.6em', color: '#ccc', fontWeight: 300 }}>
        {expanded ? desc : shortDesc}
        {hasMore && (
          <>
            {!expanded && '... '}
            <button
              onClick={() => setExpanded(v => !v)}
              className="btn btn-link p-0 ml-1"
              style={{ color: '#cae962', fontSize: 12, fontWeight: 600, verticalAlign: 'baseline' }}
            >
              {expanded ? '- Less' : '+ More'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
