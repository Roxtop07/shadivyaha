export {}
/**
 * Quick health check for every demo account the user listed:
 * login -> /api/auth/me -> /api/dashboard/stats (the dashboard home data source)
 */
const ACCOUNTS = [
  ['super@shadivyaha.io', 'Super Admin'],
  ['admin.sharma@shadivyaha.io', 'Wedding Admin'],
  ['planner@shadivyaha.io', 'Planner'],
  ['photo.head@shadivyaha.io', 'Photo Head'],
  ['photo.staff@shadivyaha.io', 'Photo Staff'],
  ['travel.manager@shadivyaha.io', 'Travel Manager'],
  ['travel.staff@shadivyaha.io', 'Travel Staff'],
  ['guest.a@shadivyaha.io', 'Guest'],
  ['vip.guest@shadivyaha.io', 'VIP Guest'],
  ['auditor@shadivyaha.io', 'Auditor'],
  ['dual@shadivyaha.io', 'Dual-role'],
]

const BASE = 'http://localhost:3000'

async function run() {
  for (const [email, label] of ACCOUNTS) {
    try {
      const login = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'demo1234' }),
      })
      const cookie = (login.headers.get('set-cookie') ?? '').split(';')[0]
      const loginData = await login.json().catch(() => ({}))
      if (!login.ok) {
        console.log(`✗ ${label.padEnd(16)} LOGIN ${login.status} ${loginData.error ?? ''}`)
        continue
      }
      const me = await fetch(`${BASE}/api/auth/me`, { headers: { cookie } })
      const meData = await me.json().catch(() => ({}))
      const profile = meData?.context?.dashboardProfile ?? '???'
      const stats = await fetch(`${BASE}/api/dashboard/stats`, { headers: { cookie } })
      let statsInfo = `${stats.status}`
      if (stats.ok) {
        const sd = await stats.json().catch(() => ({}))
        const keys = Object.keys(sd ?? {})
        statsInfo = `200 (${keys.slice(0, 4).join(',')}…)`
      } else {
        const sd = await stats.json().catch(() => ({}))
        statsInfo = `${stats.status} ${sd?.error ?? ''}`
      }
      // Also fetch the dashboard document itself
      const page = await fetch(`${BASE}/dashboard`, { headers: { cookie }, redirect: 'manual' })
      console.log(
        `✓ ${label.padEnd(16)} login=200 profile=${profile} stats=${statsInfo} page=${page.status}`
      )
    } catch (e) {
      console.log(`✗ ${label.padEnd(16)} EXCEPTION ${(e as Error).message}`)
    }
  }
}

run()
