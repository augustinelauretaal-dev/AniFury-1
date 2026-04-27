import { config } from '@/lib/config'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: `DMCA - ${config.title}` }

export default function DmcaPage() {
  return (
    <div id="main-wrapper">
      <div className="information_page">
        <div className="container">
          <div className="information_page-wrap medium-page">
            <div className="prebreadcrumb">
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                  <li className="breadcrumb-item"><Link href="/">Home</Link></li>
                  <li className="breadcrumb-item active">DMCA</li>
                </ol>
              </nav>
            </div>
            <article className="article-infor">
              <h1 className="h2-heading">DMCA Takedown Request Requirements</h1>
              <p>We take the intellectual property rights of others seriously and require that our Users do the same. If you own a copyright and want to report a claim that a third party is infringing that material, please submit a DMCA report and we will take appropriate action.</p>
              <h2 className="h4-heading">DMCA Report Requirements</h2>
              <ul>
                <li>A description of the copyrighted work that you claim is being infringed;</li>
                <li>A description of the material you claim is infringing and the URL or other location of that material;</li>
                <li>Your name, title (if acting as an agent), address, telephone number, and email address;</li>
                <li>The following statement: <i>&quot;I have a good faith belief that the use of the copyrighted material I am complaining of is not authorized by the copyright owner, its agent, or the law&quot;</i>;</li>
                <li>The following statement: <i>&quot;The information in this notice is accurate and, under penalty of perjury, I am the owner, or authorized to act on behalf of the owner, of the copyright or of an exclusive right that is allegedly infringed&quot;</i>;</li>
                <li>An electronic or physical signature of the owner of the copyright or a person authorized to act on the owner&apos;s behalf.</li>
              </ul>
              <p>We will review your DMCA request and take proper actions, including removal of the content from the website.</p>
            </article>
          </div>
        </div>
      </div>
    </div>
  )
}
