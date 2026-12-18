import { NextResponse, type NextRequest } from 'next/server'

/**
 * No login gate (John, Dec 18, 2026): the site is open — no password, no session,
 * nothing to time out. The login route/page still exist but nothing routes to them.
 * To restore the gate, reinstate the session check from web/auth (kept intact).
 */
export function middleware(_req: NextRequest) {
  return NextResponse.next()
}

export const config = { matcher: ['/((?!_next/|favicon.ico|icon.svg).*)'] }
