'use client'
import Link from 'next/link'
import Image from 'next/image'
import { config } from '@/lib/config'

const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export default function Footer() {
  return (
    <div id="footer">
      <div id="footer-about">
        <div className="container">
          <div className="footer-top">
            <Link href="/" className="footer-logo">
              <Image src="/images/logo_zoro.png" alt={config.title} width={120} height={40} style={{ width: 'auto', height: 40 }} />
            </Link>
            <div className="footer-joingroup">
              <div className="zoro-group">
                <div className="zrg-list">
                  <div className="item">
                    <button
                    title="Share this site"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: config.title, url: window.location.href })
                      } else {
                        navigator.clipboard.writeText(window.location.href)
                        alert('Link copied to clipboard!')
                      }
                    }}
                    style={{ cursor: 'pointer', border: 0, background: 'rgba(255,255,255,0.1)', color: '#a90100', padding: '10px', borderRadius: '4px' }}
                  >
                    <i className="fas fa-share-alt" style={{ fontSize: 22 }} />
                  </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="clearfix" />
          </div>

          <div className="footer-az">
            <div className="block mb-3">
              <span className="ftaz">A-Z LIST</span>
              <span className="size-s">Searching anime order by alphabet name A to Z.</span>
            </div>
            <ul className="ulclear az-list">
              <li><Link href="/anime">All</Link></li>
              {AZ.map(l => (
                <li key={l}><Link href={`/az-list/${l}`}>{l}</Link></li>
              ))}
            </ul>
            <div className="clearfix" />
          </div>

          <div className="footer-links">
            <ul className="ulclear">
              <li><Link href="/terms">Terms of service</Link></li>
              <li><Link href="/dmca">DMCA</Link></li>
            </ul>
            <div className="clearfix" />
          </div>

          <div className="about-text">
            {config.title} does not store any files on our server, we only share link to the media which is hosted on 3rd party services.
          </div>
          <p className="copyright">
            Copyright © {new Date().getFullYear()} <Link href="/">{config.title}</Link>. All Rights Reserved
          </p>
        </div>
      </div>
    </div>
  )
}
