import type { Metadata } from 'next'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { config } from '@/lib/config'

export const metadata: Metadata = {
  title: `${config.title} - Watch Anime Online Free`,
  description: `${config.title} #1 Watch High Quality Anime Online Without Ads`,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div id="sidebar_menu_bg" />
        <div id="wrapper">
          <Header />
          <div className="clearfix" />
          {children}
          <Footer />
        </div>
        <div id="mask-overlay" />
      </body>
    </html>
  )
}
