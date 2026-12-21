import { NextResponse, type NextRequest } from 'next/server'

/**
 * No login gate (John, Dec 18, 2026): the site is open — no password, no session,
 * nothing to time out. The login page and routes were deleted entirely on
 * Dec 20, 2026 (John's order); /login permanently redirects to / (next.config).
 */
export function middleware(_req: NextRequest) {
  return NextResponse.next()
}

export const config = { matcher: ['/((?!_next/|favicon.ico|icon.svg).*)'] }
