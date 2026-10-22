/**
 * Netlify scheduled function: ping the API every 10 minutes.
 *
 * The API runs on Render's free plan, which sleeps after 15 idle minutes and
 * takes about a minute to wake: longer than the site's server code waits, so
 * the first visitor after a quiet spell would see an error. One always-on
 * service fits in Render's 750 free hours a month.
 */

export default async function keepApiAwake(): Promise<Response> {
  const base = (process.env.BACKEND_URL || '').replace(/\/+$/, '')
  if (!base.startsWith('https://')) return new Response('BACKEND_URL not set', { status: 200 })
  try {
    const res = await fetch(`${base}/health`, { signal: AbortSignal.timeout(25_000) })
    return new Response(`API ${res.status}`, { status: 200 })
  } catch (err) {
    return new Response(`API unreachable: ${String(err).slice(0, 120)}`, { status: 200 })
  }
}

export const config = { schedule: '*/10 * * * *' }
