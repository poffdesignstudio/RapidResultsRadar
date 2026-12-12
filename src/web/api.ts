import { NextResponse } from 'next/server'
import { MissingConfigError } from './db'

/** Wraps an API handler: errors come back as JSON with a plain message instead of a blank 500. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response | unknown>) {
  return async (...args: A): Promise<Response> => {
    try {
      const out = await fn(...args)
      return out instanceof Response ? out : NextResponse.json(out ?? { ok: true })
    } catch (e) {
      const missing = e instanceof MissingConfigError
      console.error(e)
      return NextResponse.json({ error: (e as Error).message, missingConfig: missing }, { status: missing ? 503 : 400 })
    }
  }
}

export const csvResponse = (text: string, fileName: string) =>
  new Response(text, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${fileName}"` } })

/** Streams CSV chunks as they are produced, so exports have no practical size limit. */
export const csvStreamResponse = (chunks: Iterable<string>, fileName: string) => {
  const encoder = new TextEncoder()
  const iterator = chunks[Symbol.iterator]()
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      // Encode a few chunks per pull so the stream stays ahead of the network.
      for (let sent = 0; sent < 8; sent++) {
        const next = iterator.next()
        if (next.done) { controller.close(); return }
        controller.enqueue(encoder.encode(next.value))
      }
    },
    cancel() { iterator.return?.() },
  })
  return new Response(stream, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${fileName}"` } })
}
