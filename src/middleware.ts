import { NextResponse, type NextRequest } from 'next/server'
import { renewedSession, SESSION_COOKIE, validSession } from './web/auth'

/** Every page and API needs a login, except the login page itself and the health check. */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (pathname === '/login' || pathname === '/api/login' || pathname === '/api/health') return NextResponse.next()
  const cookie = req.cookies.get(SESSION_COOKIE)?.value
  if (await validSession(cookie)) {
    const res = NextResponse.next()
    // Sliding renewal: silently re-issue the cookie when the token is aging, so a logged-in
    // user is never bounced to /login just because time passed.
    const renewed = await renewedSession(cookie)
    if (renewed) res.cookies.set(SESSION_COOKIE, renewed.value, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: renewed.maxAge })
    return res
  }
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Not logged in' }, { status: 401 })
  return NextResponse.redirect(new URL('/login', req.url))
}

export const config = { matcher: ['/((?!_next/|favicon.ico|icon.svg).*)'] }
