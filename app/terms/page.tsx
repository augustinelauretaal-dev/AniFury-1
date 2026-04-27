import { config } from '@/lib/config'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: `Terms of Service - ${config.title}` }

export default function TermsPage() {
  return (
    <div id="main-wrapper">
      <div className="information_page">
        <div className="container">
          <div className="information_page-wrap medium-page">
            <div className="prebreadcrumb">
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                  <li className="breadcrumb-item"><Link href="/">Home</Link></li>
                  <li className="breadcrumb-item active">Terms and Conditions</li>
                </ol>
              </nav>
            </div>
            <article className="article-infor">
              <h1 className="h2-heading">{config.title} Anime Website Terms and Conditions of Use</h1>
              <h2 className="h4-heading">1. Terms</h2>
              <p>By accessing this Website you are agreeing to be bound by these Website Terms and Conditions of Use and agree that you are responsible for the agreement with any applicable local laws. If you disagree with any of these terms, you are prohibited from accessing this site.</p>
              <h2 className="h4-heading">2. Use License</h2>
              <p>Permission is granted to temporarily download one copy of the materials on {config.title}&apos;s Website for personal, non-commercial transitory viewing only. Under this license you may not:</p>
              <ul>
                <li>modify or copy the materials;</li>
                <li>use the materials for any commercial purpose or for any public display;</li>
                <li>attempt to reverse engineer any software contained on {config.title}&apos;s Website;</li>
                <li>remove any copyright or other proprietary notations from the materials.</li>
              </ul>
              <h2 className="h4-heading">3. Disclaimer</h2>
              <p>All the materials on {config.title}&apos;s Website are provided &quot;as is&quot;. {config.title} makes no warranties, may it be expressed or implied, therefore negates all other warranties.</p>
              <h2 className="h4-heading">4. Limitations</h2>
              <p>{config.title} or its suppliers will not be held accountable for any damages that will arise with the use or inability to use the materials on {config.title}&apos;s Website.</p>
              <h2 className="h4-heading">5. Governing Law</h2>
              <p>Any claim related to {config.title}&apos;s Website shall be governed by applicable laws without regards to conflict of law provisions.</p>
            </article>
          </div>
        </div>
      </div>
    </div>
  )
}
