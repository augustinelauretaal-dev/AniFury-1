'use client'
import { useEffect, useState } from 'react'

export default function NextAiringCountdown({ episode, airingAt }: { episode: number; airingAt: number }) {
  const [countdown, setCountdown] = useState('')

  useEffect(() => {
    const tick = () => {
      const diff = airingAt * 1000 - Date.now()
      if (diff <= 0) { setCountdown('Aired'); return }
      const d = Math.floor(diff / 86400000)
      const h = Math.floor((diff % 86400000) / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      setCountdown(`${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [airingAt])

  return (
    <div style={{
      background: '#2a2c31',
      padding: '15px 20px',
      marginTop: 10,
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <i className="fas fa-clock" style={{ color: '#cae962', fontSize: 18 }} />
        <span style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>Next Episode Airing</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ background: '#cae962', color: '#111', fontWeight: 700, fontSize: 12, padding: '3px 10px', borderRadius: 20 }}>
          EP {episode}
        </span>
        <span style={{ color: '#cae962', fontWeight: 700, fontSize: 16, letterSpacing: 1 }}>
          {countdown}
        </span>
        <span style={{ color: '#888', fontSize: 12 }}>
          {new Date(airingAt * 1000).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
        </span>
      </div>
    </div>
  )
}
