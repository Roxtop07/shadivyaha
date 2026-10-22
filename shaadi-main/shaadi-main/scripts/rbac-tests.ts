export {}
/**
 * ShadiVyaha RBAC security test suite — exercises the REAL API with real
 * session cookies. Backend authorization is the authority under test.
 *
 * Run: node scripts/rbac-tests.ts
 */

const BASE = 'http://localhost:3000'
const PASSWORD = 'demo1234'

let passed = 0
let failed = 0

function ok(name: string, condition: boolean, detail?: string) {
  if (condition) {
    passed++
    console.log(`  ✅ ${name}`)
  } else {
    failed++
    console.log(`  ❌ ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

/** Tiny cookie-jar fetch wrapper. */
function makeClient() {
  const jar = new Map<string, string>()
  return {
    async req(method: string, path: string, body?: unknown) {
      const headers: Record<string, string> = {}
      if (jar.size > 0) {
        headers['cookie'] = Array.from(jar.entries())
          .map(([k, v]) => `${k}=${v}`)
          .join('; ')
      }
      if (body !== undefined) headers['content-type'] = 'application/json'
      const res = await fetch(`${BASE}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: 'manual',
      })
      for (const raw of res.headers.getSetCookie?.() ?? []) {
        const [pair] = raw.split(';')
        const eq = pair.indexOf('=')
        jar.set(pair.slice(0, eq), pair.slice(eq + 1))
      }
      let json: any = null
      try {
        json = await res.json()
      } catch {}
      return { status: res.status, json }
    },
  }
}

async function login(email: string) {
  const client = makeClient()
  const res = await client.req('POST', '/api/auth/login', { email, password: PASSWORD })
  return { client, res }
}

async function main() {
  console.log('\n════════════════════════════════════════════════')
  console.log(' ShadiVyaha RBAC Security Test Suite')
  console.log('════════════════════════════════════════════════\n')

  // ---------- 1. Authentication ----------
  console.log('▸ Authentication')
  const anon = makeClient()
  const unauth = await anon.req('GET', '/api/guests')
  ok('unauthenticated /api/guests → 401', unauth.status === 401, `got ${unauth.status}`)
  const statsUnauth = await anon.req('GET', '/api/dashboard/stats')
  ok('unauthenticated /api/dashboard/stats → 401', statsUnauth.status === 401)
  const auditUnauth = await anon.req('GET', '/api/audit')
  ok('unauthenticated /api/audit → 401', auditUnauth.status === 401)

  const bad = await login('admin.sharma@shadivyaha.io')
  const badPw = await makeClient().req('POST', '/api/auth/login', {
    email: 'admin.sharma@shadivyaha.io',
    password: 'wrong-password',
  })
  ok('wrong password → 401', badPw.status === 401)
  const suspended = await makeClient().req('POST', '/api/auth/login', {
    email: 'suspended@shadivyaha.io',
    password: PASSWORD,
  })
  ok('suspended user login → 403', suspended.status === 403)

  // ---------- 2. Role logins ----------
  console.log('\n▸ Role logins')
  const roles = [
    ['super@shadivyaha.io', 'SUPER_ADMIN'],
    ['platform@shadivyaha.io', 'PLATFORM_ADMIN'],
    ['support@shadivyaha.io', 'SUPPORT_ADMIN'],
    ['admin.sharma@shadivyaha.io', 'WEDDING_ADMIN (A)'],
    ['dual@shadivyaha.io', 'DUAL (admin A + coordinator B)'],
    ['admin.kapoor@shadivyaha.io', 'WEDDING_ADMIN (B)'],
    ['planner@shadivyaha.io', 'WEDDING_PLANNER'],
    ['coordinator@shadivyaha.io', 'WEDDING_COORDINATOR'],
    ['photo.head@shadivyaha.io', 'PHOTO_HEAD'],
    ['photo.staff@shadivyaha.io', 'PHOTO_STAFF'],
    ['hospitality.head@shadivyaha.io', 'HOSPITALITY_HEAD'],
    ['logistics.staff@shadivyaha.io', 'LOGISTICS_STAFF'],
    ['travel.manager@shadivyaha.io', 'TRAVEL_MANAGER'],
    ['travel.staff@shadivyaha.io', 'TRAVEL_STAFF'],
    ['guest.a@shadivyaha.io', 'GUEST'],
    ['vip.guest@shadivyaha.io', 'VIP_GUEST'],
    ['readonly@shadivyaha.io', 'READ_ONLY'],
    ['auditor@shadivyaha.io', 'AUDITOR'],
  ] as const
  const sessions: Record<string, { client: ReturnType<typeof makeClient>; ctx: any }> = {}
  for (const [email, label] of roles) {
    const { client, res } = await login(email)
    ok(`login ${label}`, res.status === 200 && res.json?.context?.user?.email === email)
    sessions[email] = { client, ctx: res.json?.context }
  }

  const weddingA = sessions['admin.sharma@shadivyaha.io'].ctx.activeWeddingId
  const weddingB = sessions['admin.kapoor@shadivyaha.io'].ctx.activeWeddingId
  ok('two distinct wedding contexts', weddingA !== weddingB && Boolean(weddingA))

  // ---------- 3. Role-aware dashboards ----------
  console.log('\n▸ Role-aware dashboard profiles')
  const profileCases: Array<[string, string]> = [
    ['super@shadivyaha.io', 'platform'],
    ['platform@shadivyaha.io', 'platform'],
    ['admin.sharma@shadivyaha.io', 'wedding-admin'],
    ['planner@shadivyaha.io', 'planner'],
    ['coordinator@shadivyaha.io', 'coordinator'],
    ['photo.head@shadivyaha.io', 'department-head'],
    ['photo.staff@shadivyaha.io', 'department-staff'],
    ['travel.manager@shadivyaha.io', 'travel-manager'],
    ['travel.staff@shadivyaha.io', 'travel-staff'],
    ['guest.a@shadivyaha.io', 'guest'],
    ['vip.guest@shadivyaha.io', 'guest'],
    ['readonly@shadivyaha.io', 'read-only'],
    ['auditor@shadivyaha.io', 'read-only'],
  ]
  for (const [email, expected] of profileCases) {
    const s = sessions[email]
    const res = await s.client.req('GET', '/api/dashboard/stats')
    ok(
      `dashboard profile ${expected} (${email})`,
      res.status === 200 && res.json?.profile === expected,
      `got ${res.json?.profile}`
    )
  }

  // ---------- 4. Guest privacy ----------
  console.log('\n▸ Guest privacy & self-service')
  const guest = sessions['guest.a@shadivyaha.io']
  const guestsRes = await guest.client.req('GET', `/api/guests?weddingId=${weddingA}`)
  ok('GUEST /api/guests → 403', guestsRes.status === 403, `got ${guestsRes.status}`)
  const self = await guest.client.req('GET', '/api/guest-self')
  ok('GUEST /api/guest-self → 200 own data', self.status === 200 && self.json?.available === true)
  ok('guest sees only own record (no other guests)', self.json?.guest?.name === 'Aarav Guest')

  const guestsA = await sessions['admin.sharma@shadivyaha.io'].client.req('GET', `/api/guests?weddingId=${weddingA}`)
  const otherGuest = guestsA.json?.guests?.find((g: any) => g.name !== 'Aarav Guest')
  const guestToGuest = await guest.client.req('GET', `/api/guests/${otherGuest.id}`)
  ok('GUEST reading another guest → 403', guestToGuest.status === 403, `got ${guestToGuest.status}`)

  const guestStats = await guest.client.req('GET', '/api/dashboard/stats')
  ok('guest dashboard KPIs are personal', guestStats.json?.kpis?.some((k: any) => k.label === 'Your RSVP'))
  const raw = JSON.stringify(guestStats.json)
  ok('guest payload contains no other guest names', !raw.includes(otherGuest.name))

  // ---------- 5. Cross-wedding isolation ----------
  console.log('\n▸ Cross-wedding isolation')
  const cross = await sessions['admin.sharma@shadivyaha.io'].client.req('GET', `/api/guests?weddingId=${weddingB}`)
  ok('WEDDING_ADMIN A → guests of wedding B → 403', cross.status === 403, `got ${cross.status}`)
  const guestsB = await sessions['admin.kapoor@shadivyaha.io'].client.req('GET', `/api/guests?weddingId=${weddingB}`)
  const guestOfB = guestsB.json?.guests?.[0]
  const crossRecord = await sessions['admin.sharma@shadivyaha.io'].client.req('GET', `/api/guests/${guestOfB?.id}`)
  ok('WEDDING_ADMIN A → record from wedding B → 403', crossRecord.status === 403)
  const crossSwitch = await sessions['admin.sharma@shadivyaha.io'].client.req('POST', '/api/auth/switch-wedding', { weddingId: weddingB })
  ok('WEDDING_ADMIN A cannot switch to wedding B', crossSwitch.status === 403)

  // ---------- 6. Wedding context switching ----------
  console.log('\n▸ Wedding context switcher')
  const dual = sessions['dual@shadivyaha.io']
  const beforeProfile = dual.ctx.dashboardProfile
  const beforePerms = new Set(dual.ctx.effectivePermissions)
  const switchRes = await dual.client.req('POST', '/api/auth/switch-wedding', { weddingId: weddingB })
  ok('dual user switches to wedding B', switchRes.status === 200)
  const afterCtx = switchRes.json?.context
  ok(
    'permissions change with wedding context',
    afterCtx?.dashboardProfile !== beforeProfile && new Set(afterCtx?.effectivePermissions).size !== beforePerms.size,
    `${beforeProfile} → ${afterCtx?.dashboardProfile}`
  )
  ok('dual user is WEDDING_ADMIN in A', beforeProfile === 'wedding-admin')
  ok('dual user is COORDINATOR in B', afterCtx?.dashboardProfile === 'coordinator')
  // Switch back for later tests
  await dual.client.req('POST', '/api/auth/switch-wedding', { weddingId: weddingA })

  // ---------- 7. Department isolation ----------
  console.log('\n▸ Department isolation')
  const photoHead = sessions['photo.head@shadivyaha.io']
  const photoTasks = await photoHead.client.req('GET', `/api/tasks?weddingId=${weddingA}`)
  const depts = new Set(photoTasks.json?.tasks?.map((t: any) => t.department?.type).filter(Boolean))
  ok('PHOTO_HEAD sees only PHOTO tasks', depts.size === 1 && depts.has('PHOTO'), `got ${Array.from(depts)}`)

  const hospTasks = await sessions['hospitality.head@shadivyaha.io'].client.req('GET', `/api/tasks?weddingId=${weddingA}`)
  const hospDepts = new Set(hospTasks.json?.tasks?.map((t: any) => t.department?.type).filter(Boolean))
  ok('HOSPITALITY_HEAD sees only HOSPITALITY tasks', hospDepts.size === 1 && hospDepts.has('HOSPITALITY'))

  // ---------- 8. Sensitive Govt-ID access ----------
  console.log('\n▸ Government ID protection')
  const aarav = guestsA.json?.guests?.find((g: any) => g.name === 'Aarav Guest')
  const vivaan = guestsA.json?.guests?.find((g: any) => g.name === 'Vivaan VIP')
  const genericList = JSON.stringify(guestsA.json)
  ok('generic guest list never contains govtId fields', !govtLeak(genericList))

  const plannerGov = await sessions['planner@shadivyaha.io'].client.req('GET', `/api/guests/${aarav.id}/govt-id`)
  ok('PLANNER govt-id → 403', plannerGov.status === 403, `got ${plannerGov.status}`)
  const photoHeadGov = await photoHead.client.req('GET', `/api/guests/${aarav.id}/govt-id`)
  ok('DEPARTMENT_HEAD govt-id → 403', photoHeadGov.status === 403)
  const staffGov = await sessions['photo.staff@shadivyaha.io'].client.req('GET', `/api/guests/${aarav.id}/govt-id`)
  ok('DEPARTMENT_STAFF govt-id → 403', staffGov.status === 403)
  const adminGov = await sessions['admin.sharma@shadivyaha.io'].client.req('GET', `/api/guests/${aarav.id}/govt-id`)
  ok('WEDDING_ADMIN govt-id → 200', adminGov.status === 200 && adminGov.json?.govtIdNumber?.includes('4321'))
  const guestOwn = await guest.client.req('GET', `/api/guests/${aarav.id}/govt-id`)
  ok('GUEST views own govt-id → 200', guestOwn.status === 200)
  const guestOther = await guest.client.req('GET', `/api/guests/${vivaan.id}/govt-id`)
  ok('GUEST views another guest govt-id → 403', guestOther.status === 403)
  const crossWeddingGov = await sessions['admin.kapoor@shadivyaha.io'].client.req('GET', `/api/guests/${aarav.id}/govt-id`)
  ok('WEDDING_ADMIN B → govt-id in wedding A → 403', crossWeddingGov.status === 403)

  // ---------- 9. Action-level RBAC ----------
  console.log('\n▸ Action-level RBAC (view vs edit vs delete)')
  const staffPatch = await sessions['photo.staff@shadivyaha.io'].client.req('PATCH', `/api/guests/${otherGuest.id}`, {
    rsvpStatus: 'CONFIRMED',
  })
  ok('PHOTO_STAFF cannot update guests → 403', staffPatch.status === 403, `got ${staffPatch.status}`)
  const headPatch = await photoHead.client.req('PATCH', `/api/guests/${otherGuest.id}`, {
    rsvpStatus: 'CONFIRMED',
  })
  ok('PHOTO_HEAD (guest.update) can update → 200', headPatch.status === 200)
  const staffDelete = await sessions['photo.staff@shadivyaha.io'].client.req('DELETE', `/api/guests/${otherGuest.id}`)
  ok('PHOTO_STAFF cannot delete guests → 403', staffDelete.status === 403)
  const headDelete = await photoHead.client.req('DELETE', `/api/guests/${otherGuest.id}`)
  ok('DEPARTMENT_HEAD cannot delete guests → 403', headDelete.status === 403)
  // create + delete round-trip by admin
  const created = await sessions['admin.sharma@shadivyaha.io'].client.req('POST', '/api/guests', {
    weddingId: weddingA,
    name: 'Temp Test Guest',
    phone: '+919999999999',
  })
  ok('WEDDING_ADMIN creates guest → 201', created.status === 201)
  const deleted = await sessions['admin.sharma@shadivyaha.io'].client.req('DELETE', `/api/guests/${created.json?.guest?.id}`)
  ok('WEDDING_ADMIN deletes guest → 200', deleted.status === 200)

  // ---------- 10. Temporary permissions ----------
  console.log('\n▸ Temporary permission expiry (server-side)')
  const logStaffTravel = await sessions['logistics.staff@shadivyaha.io'].client.req('GET', `/api/travel?weddingId=${weddingA}`)
  ok('LOGISTICS_STAFF with valid temp grant → travel 200', logStaffTravel.status === 200)
  const hospStaff = makeClient()
  await hospStaff.req('POST', '/api/auth/login', { email: 'hospitality.staff@shadivyaha.io', password: PASSWORD })
  const hospTravel = await hospStaff.req('GET', `/api/travel?weddingId=${weddingA}`)
  ok('HOSPITALITY_STAFF with EXPIRED grant → travel 403', hospTravel.status === 403, `got ${hospTravel.status}`)

  // ---------- 11. Module-level permissions ----------
  console.log('\n▸ Module & widget-level permissions')
  const coordAudit = await sessions['coordinator@shadivyaha.io'].client.req('GET', '/api/audit')
  ok('COORDINATOR /api/audit → 403', coordAudit.status === 403)
  const auditorAudit = await sessions['auditor@shadivyaha.io'].client.req('GET', '/api/audit')
  ok('AUDITOR /api/audit → 200', auditorAudit.status === 200)
  const staffBroadcast = await sessions['photo.staff@shadivyaha.io'].client.req('POST', '/api/broadcasts', {
    weddingId: weddingA,
    title: 'Should not send',
    body: 'blocked',
  })
  ok('PHOTO_STAFF cannot broadcast → 403', staffBroadcast.status === 403)
  const coordBroadcast = await sessions['coordinator@shadivyaha.io'].client.req('POST', '/api/broadcasts', {
    weddingId: weddingA,
    title: 'Coordinator ops note',
    body: 'Stage check at 5 PM.',
    audience: 'DEPARTMENTS',
  })
  ok('COORDINATOR (broadcast.send) can broadcast → 201', coordBroadcast.status === 201)
  const plannerUsers = await sessions['planner@shadivyaha.io'].client.req('GET', '/api/platform/users')
  ok('PLANNER /api/platform/users → 403', plannerUsers.status === 403)
  const adminUsers = await sessions['admin.sharma@shadivyaha.io'].client.req('GET', '/api/platform/users')
  ok(
    'WEDDING_ADMIN sees only wedding-scoped users',
    adminUsers.status === 200 && adminUsers.json?.scope === 'wedding' && (adminUsers.json?.count ?? 0) < (adminUsers.status === 200 ? 25 : 0),
    `count=${adminUsers.json?.count}`
  )
  const adminUserNames: string[] = (adminUsers.json?.users ?? []).map((u: any) => u.name as string)
  ok('WEDDING_ADMIN user list has no Kapoor (wedding B) staff', !adminUserNames.some((n) => n.includes('Kapoor')))

  // ---------- 12. Travel staff assignment scoping ----------
  console.log('\n▸ Travel staff data scoping')
  const travelStaff = sessions['travel.staff@shadivyaha.io']
  const staffBoard = await travelStaff.client.req('GET', `/api/travel?weddingId=${weddingA}`)
  ok('TRAVEL_STAFF sees only assigned pickups', staffBoard.json?.scope === 'assigned')
  const assignedCount = staffBoard.json?.pickups?.length ?? 0
  const fullBoard = await sessions['travel.manager@shadivyaha.io'].client.req('GET', `/api/travel?weddingId=${weddingA}`)
  ok('TRAVEL_MANAGER sees the full board', (fullBoard.json?.pickups?.length ?? 0) > assignedCount)
  const unassignedPickup = (fullBoard.json?.pickups ?? []).find((p: any) => p.id !== staffBoard.json?.pickups?.[0]?.id)
  const patchForeign = await travelStaff.client.req('PATCH', '/api/travel', {
    pickupId: unassignedPickup?.id,
    status: 'COMPLETED',
  })
  ok('TRAVEL_STAFF cannot update a pickup not assigned to them → 403', patchForeign.status === 403)

  // ---------- 13. Signup + empty state ----------
  console.log('\n▸ Signup & role-aware empty state')
  const fresh = makeClient()
  const signupRes = await fresh.req('POST', '/api/auth/signup', {
    name: 'Brand New User',
    email: `newuser-${Date.now()}@example.com`,
    password: 'testpass123',
  })
  ok('signup → 201', signupRes.status === 201)
  const freshStats = await fresh.req('GET', '/api/dashboard/stats')
  ok(
    'new user without roles gets scope empty state',
    freshStats.status === 200 &&
      typeof freshStats.json?.emptyMessage === 'string' &&
      freshStats.json.emptyMessage.includes('assigned scope'),
    JSON.stringify(freshStats.json).slice(0, 120)
  )
  const dupe = await makeClient().req('POST', '/api/auth/signup', {
    name: 'Dup',
    email: 'super@shadivyaha.io',
    password: 'testpass123',
  })
  ok('duplicate email → 409', dupe.status === 409)

  // ---------- 14. Audit trail integrity ----------
  console.log('\n▸ Audit trail integrity')
  const auditTrail = await sessions['super@shadivyaha.io'].client.req('GET', '/api/audit?limit=200')
  const actions: string[] = (auditTrail.json?.logs ?? []).map((l: any) => l.action)
  ok('GOVT_ID_ACCESS recorded', actions.includes('GOVT_ID_ACCESS'))
  ok('WEDDING_SWITCH recorded', actions.includes('WEDDING_SWITCH'))
  ok('GUEST_CREATE recorded', actions.includes('GUEST_CREATE'))
  ok('GUEST_DELETE recorded', actions.includes('GUEST_DELETE'))
  ok('BROADCAST_SEND recorded', actions.includes('BROADCAST_SEND'))
  ok('ACCESS_DENIED recorded (blocked attempts)', actions.includes('ACCESS_DENIED'))
  ok('LOGIN_FAILED recorded', actions.includes('LOGIN_FAILED'))

  // ---------- 15. Privilege escalation ----------
  console.log('\n▸ Privilege escalation defenses')
  const esc1 = await sessions['admin.sharma@shadivyaha.io'].client.req('GET', '/api/dashboard/stats?weddingId=anything')
  ok('client-supplied params cannot widen scope', esc1.status === 200 && esc1.json?.profile === 'wedding-admin')
  const guestEsc = await guest.client.req('POST', '/api/guests', {
    weddingId: weddingA,
    name: 'Sneaky',
    phone: '+910000000000',
  })
  ok('GUEST cannot create guests', guestEsc.status === 403)
  const settingsProbe = await sessions['planner@shadivyaha.io'].client.req('GET', '/api/platform/users')
  ok('non-admin cannot enumerate users', settingsProbe.status === 403)

  console.log('\n════════════════════════════════════════════════')
  console.log(` RESULT: ${passed} passed · ${failed} failed`)
  console.log('════════════════════════════════════════════════\n')
  process.exit(failed > 0 ? 1 : 0)
}

function govtLeak(json: string): boolean {
  return /govtId(Number|Type)/.test(json)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
