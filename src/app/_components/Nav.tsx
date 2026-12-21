'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS: [string, string][] = [
  ['/', 'SEARCH'],
  ['/leads', 'ALL LEADS'],
  ['/tracker', 'CAMPAIGN TRACKER'],
  ['/lists', 'DNC'],
  ['/sources', 'SOURCES'],
  ['/calls', 'CALLS'],
]

const isActive = (href: string, path: string) =>
  href === '/' ? path === '/' || path.startsWith('/searches') : path.startsWith(href)

/**
 * The app shell: a fixed black sidebar on the left (logo on top, the section nav
 * under it) and a content region on the right that scrolls on its own.
 * No login anywhere (John, Dec 20, 2026): the site is open.
 */
export function Nav({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <img src="/rapid-radar-logo.png" alt="Rapid Radar" />
        </Link>
        <nav className="sidenav">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={isActive(href, path) ? 'on' : ''}>{label}</Link>
          ))}
        </nav>
      </aside>
      <div className="content">
        <main>{children}</main>
      </div>
    </div>
  )
}
