/**
 * ShadiVyaha RBAC seed — run with: bun prisma/seed.ts
 * Wipes and rebuilds the demo dataset: permissions, roles, weddings,
 * departments, users for every role tier, guests, rooms, tasks, travel,
 * broadcasts, minutes, showflow, temporary permissions and audit samples.
 */

import { PrismaClient } from '@prisma/client'
import { randomBytes, scryptSync } from 'crypto'
import { PERMISSIONS } from '../src/lib/rbac/permissions'
import { ROLES } from '../src/lib/rbac/roles'

const db = new PrismaClient()

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

const DEMO_PASSWORD = 'demo1234'

const d = (dayOffset: number, hour = 10, minute = 0) => {
  const dt = new Date('2026-12-08T00:00:00Z')
  dt.setDate(dt.getDate() + dayOffset)
  dt.setHours(hour, minute, 0, 0)
  return dt
}

async function main() {
  console.log('⏳ clearing existing data…')
  await db.auditLog.deleteMany()
  await db.temporaryPermission.deleteMany()
  await db.session.deleteMany()
  await db.userRole.deleteMany()
  await db.rolePermission.deleteMany()
  await db.showflowItem.deleteMany()
  await db.minute.deleteMany()
  await db.broadcast.deleteMany()
  await db.pickup.deleteMany()
  await db.vehicle.deleteMany()
  await db.task.deleteMany()
  await db.room.deleteMany()
  await db.guest.deleteMany()
  await db.team.deleteMany()
  await db.department.deleteMany()
  await db.wedding.deleteMany()
  await db.user.deleteMany()
  await db.role.deleteMany()
  await db.permission.deleteMany()

  // ---------------- permissions + roles ----------------
  console.log('⏳ seeding permissions & roles…')
  const permMap = new Map<string, string>()
  for (const p of PERMISSIONS) {
    const created = await db.permission.create({
      data: { key: p.key, category: p.category, description: p.description },
    })
    permMap.set(p.key, created.id)
  }

  const roleMap = new Map<string, string>()
  for (const r of ROLES) {
    const role = await db.role.create({
      data: { key: r.key, name: r.name, tier: r.tier, description: r.description },
    })
    roleMap.set(r.key, role.id)
    if (r.permissions.length > 0) {
      await db.rolePermission.createMany({
        data: r.permissions
          .map((key) => permMap.get(key))
          .filter((id): id is string => Boolean(id))
          .map((permissionId) => ({ roleId: role.id, permissionId })),
      })
    }
  }

  // ---------------- weddings ----------------
  console.log('⏳ seeding weddings…')
  const weddingA = await db.wedding.create({
    data: {
      name: 'Sharma Wedding 2026',
      slug: 'sharma-2026',
      city: 'Jaipur',
      date: d(0, 19),
      status: 'ACTIVE',
    },
  })
  const weddingB = await db.wedding.create({
    data: {
      name: 'Kapoor Reception 2026',
      slug: 'kapoor-2026',
      city: 'Udaipur',
      date: d(21, 18),
      status: 'ACTIVE',
    },
  })

  // ---------------- departments ----------------
  console.log('⏳ seeding departments…')
  const deptTypes = [
    { type: 'PHOTO', name: 'Photo & Camera' },
    { type: 'HOSPITALITY', name: 'Hospitality Desk' },
    { type: 'LOGISTICS', name: 'Logistics & Fleet' },
    { type: 'DECOR', name: 'Decor & Stage' },
    { type: 'CATERING', name: 'Catering & Banquets' },
    { type: 'ENTERTAINMENT', name: 'Entertainment & Show' },
  ]
  const deptA = new Map<string, string>()
  for (const dept of deptTypes) {
    const created = await db.department.create({
      data: { weddingId: weddingA.id, type: dept.type, name: dept.name, status: 'READY' },
    })
    deptA.set(dept.type, created.id)
  }
  for (const dept of deptTypes.slice(0, 4)) {
    await db.department.create({
      data: { weddingId: weddingB.id, type: dept.type, name: dept.name, status: 'READY' },
    })
  }

  // ---------------- users ----------------
  console.log('⏳ seeding users & scoped role assignments…')
  const pw = hashPassword(DEMO_PASSWORD)

  async function addUser(
    email: string,
    name: string,
    roleKey: string,
    scope?: { weddingId?: string; departmentId?: string }
  ) {
    const user = await db.user.create({
      data: { email, name, passwordHash: pw, status: 'ACTIVE' },
    })
    const roleId = roleMap.get(roleKey)!
    await db.userRole.create({
      data: {
        userId: user.id,
        roleId,
        weddingId: scope?.weddingId ?? null,
        departmentId: scope?.departmentId ?? null,
      },
    })
    return user
  }

  const superAdmin = await addUser('super@shadivyaha.io', 'Meera Super', 'SUPER_ADMIN')
  await addUser('platform@shadivyaha.io', 'Raj Platform', 'PLATFORM_ADMIN')
  await addUser('support@shadivyaha.io', 'Sona Support', 'SUPPORT_ADMIN')

  const adminSharma = await addUser('admin.sharma@shadivyaha.io', 'Anita Sharma', 'WEDDING_ADMIN', { weddingId: weddingA.id })
  await addUser('admin.kapoor@shadivyaha.io', 'Vikram Kapoor', 'WEDDING_ADMIN', { weddingId: weddingB.id })
  // Dual-role user: WEDDING_ADMIN on A + WEDDING_COORDINATOR on B (context switch demo)
  const dual = await db.user.create({
    data: { email: 'dual@shadivyaha.io', name: 'Deepa Dual', passwordHash: pw, status: 'ACTIVE' },
  })
  await db.userRole.create({
    data: { userId: dual.id, roleId: roleMap.get('WEDDING_ADMIN')!, weddingId: weddingA.id },
  })
  await db.userRole.create({
    data: { userId: dual.id, roleId: roleMap.get('WEDDING_COORDINATOR')!, weddingId: weddingB.id },
  })

  await addUser('planner@shadivyaha.io', 'Farah Planner', 'WEDDING_PLANNER', { weddingId: weddingA.id })
  await addUser('coordinator@shadivyaha.io', 'Nikhil Coordinator', 'WEDDING_COORDINATOR', { weddingId: weddingA.id })
  await addUser('events@shadivyaha.io', 'Riya Events', 'EVENT_MANAGER', { weddingId: weddingA.id })

  await addUser('photo.head@shadivyaha.io', 'Arjun Photohead', 'PHOTO_HEAD', { weddingId: weddingA.id, departmentId: deptA.get('PHOTO')! })
  const photoStaff = await addUser('photo.staff@shadivyaha.io', 'Kiran Photostaff', 'PHOTO_STAFF', { weddingId: weddingA.id, departmentId: deptA.get('PHOTO')! })
  await addUser('hospitality.head@shadivyaha.io', 'Gita Hosphead', 'HOSPITALITY_HEAD', { weddingId: weddingA.id, departmentId: deptA.get('HOSPITALITY')! })
  await addUser('hospitality.staff@shadivyaha.io', 'Ramesh Hospstaff', 'HOSPITALITY_STAFF', { weddingId: weddingA.id, departmentId: deptA.get('HOSPITALITY')! })
  await addUser('logistics.head@shadivyaha.io', 'Suresh Loghead', 'LOGISTICS_HEAD', { weddingId: weddingA.id, departmentId: deptA.get('LOGISTICS')! })
  const logisticsStaff = await addUser('logistics.staff@shadivyaha.io', 'Pooja Logstaff', 'LOGISTICS_STAFF', { weddingId: weddingA.id, departmentId: deptA.get('LOGISTICS')! })
  await addUser('decor.head@shadivyaha.io', 'Anjali Decorhead', 'DECOR_HEAD', { weddingId: weddingA.id, departmentId: deptA.get('DECOR')! })
  await addUser('catering.head@shadivyaha.io', 'Manoj Caterhead', 'CATERING_HEAD', { weddingId: weddingA.id, departmentId: deptA.get('CATERING')! })
  await addUser('entertainment.head@shadivyaha.io', 'Zoya Enthead', 'ENTERTAINMENT_HEAD', { weddingId: weddingA.id, departmentId: deptA.get('ENTERTAINMENT')! })

  await addUser('travel.manager@shadivyaha.io', 'Hari Travelmgr', 'TRAVEL_MANAGER', { weddingId: weddingA.id })
  const travelStaff = await addUser('travel.staff@shadivyaha.io', 'Lata Travelstaff', 'TRAVEL_STAFF', { weddingId: weddingA.id })

  await addUser('readonly@shadivyaha.io', 'Ishan Readonly', 'READ_ONLY', { weddingId: weddingA.id })
  await addUser('auditor@shadivyaha.io', 'Nadia Auditor', 'AUDITOR', { weddingId: weddingA.id })

  // ---------------- temporary permissions ----------------
  console.log('⏳ seeding temporary permissions…')
  // Valid grant: logistics staff may view the travel board until +7 days
  // (travel.view is NOT part of LOGISTICS_STAFF's base permissions).
  await db.temporaryPermission.create({
    data: {
      userId: logisticsStaff.id,
      permissionKey: 'travel.view',
      weddingId: weddingA.id,
      departmentId: deptA.get('LOGISTICS')!,
      grantedBy: adminSharma.id,
      reason: 'Fleet coordination during airport batch arrivals, temporary cross-department access',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  })
  // EXPIRED grant: hospitality staff had travel board view (expired yesterday).
  await db.temporaryPermission.create({
    data: {
      userId: (await db.user.findUniqueOrThrow({ where: { email: 'hospitality.staff@shadivyaha.io' } })).id,
      permissionKey: 'travel.view',
      weddingId: weddingA.id,
      departmentId: deptA.get('HOSPITALITY')!,
      grantedBy: adminSharma.id,
      reason: 'Room-guest arrival sync — expired grant kept on purpose for RBAC tests',
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
  })

  // ---------------- guests ----------------
  console.log('⏳ seeding guests…')
  const guestData = [
    { name: 'Aarav Guest', phone: '+919800000001', email: 'guest.a@shadivyaha.io', city: 'Delhi', category: 'STANDARD', rsvp: 'CONFIRMED', mode: 'FLIGHT' },
    { name: 'Vivaan VIP', phone: '+919800000002', email: 'vip.guest@shadivyaha.io', city: 'Mumbai', category: 'VIP', rsvp: 'CONFIRMED', mode: 'FLIGHT' },
    { name: 'Tanvi Mehta', phone: '+919800000003', email: 'tanvi@example.com', city: 'Bengaluru', category: 'FAMILY', rsvp: 'CONFIRMED', mode: 'TRAIN' },
    { name: 'Rohan Gupta', phone: '+919800000004', email: 'rohan@example.com', city: 'Ahmedabad', category: 'STANDARD', rsvp: 'PENDING', mode: 'TRAIN' },
    { name: 'Ishita Rao', phone: '+919800000005', email: 'ishita@example.com', city: 'Hyderabad', category: 'STANDARD', rsvp: 'PENDING', mode: 'FLIGHT' },
    { name: 'Kabir Singh', phone: '+919800000006', email: 'kabir@example.com', city: 'Chandigarh', category: 'VIP', rsvp: 'CONFIRMED', mode: 'CAR' },
    { name: 'Anaya Verma', phone: '+919800000007', email: 'anaya@example.com', city: 'Pune', category: 'STANDARD', rsvp: 'DECLINED', mode: null },
    { name: 'Dev Patel', phone: '+919800000008', email: 'dev@example.com', city: 'Surat', category: 'STANDARD', rsvp: 'CONFIRMED', mode: 'TRAIN' },
    { name: 'Sara Khan', phone: '+919800000009', email: 'sara@example.com', city: 'Lucknow', category: 'FAMILY', rsvp: 'PENDING', mode: 'FLIGHT' },
    { name: 'Aditya Roy', phone: '+919800000010', email: 'aditya@example.com', city: 'Kolkata', category: 'STANDARD', rsvp: 'CONFIRMED', mode: 'FLIGHT' },
    { name: 'Nisha Bansal', phone: '+919800000011', email: 'nisha@example.com', city: 'Jaipur', category: 'FAMILY', rsvp: 'CONFIRMED', mode: 'CAR' },
    { name: 'Yash Malhotra', phone: '+919800000012', email: 'yash@example.com', city: 'Delhi', category: 'STANDARD', rsvp: 'PENDING', mode: 'TRAIN' },
  ]
  const guests: { id: string; name: string }[] = []
  for (let i = 0; i < guestData.length; i++) {
    const g = guestData[i]
    const created = await db.guest.create({
      data: {
        weddingId: weddingA.id,
        name: g.name,
        phone: g.phone,
        email: g.email,
        city: g.city,
        category: g.category,
        rsvpStatus: g.rsvp,
        arrivalMode: g.mode,
        arrivalAt: g.mode ? d(-1, 14, 30) : null,
        departureAt: g.rsvp === 'CONFIRMED' ? d(2, 11) : null,
        notes: i === 3 ? 'Wheelchair assistance requested at Jaipur station' : null,
      },
    })
    guests.push({ id: created.id, name: created.name })
  }
  // A few guests for wedding B (cross-tenant isolation tests).
  for (const g of [
    { name: 'Kapoor Cousin', phone: '+919810000001', email: 'k.cousin@example.com', city: 'Udaipur', rsvp: 'CONFIRMED' },
    { name: 'Kapoor Friend', phone: '+919810000002', email: 'k.friend@example.com', city: 'Mumbai', rsvp: 'PENDING' },
  ]) {
    await db.guest.create({
      data: { weddingId: weddingB.id, name: g.name, phone: g.phone, email: g.email, city: g.city, rsvpStatus: g.rsvp },
    })
  }

  // Guest-facing accounts linked to their guest records.
  const guestAccount = await db.user.create({
    data: { email: 'guest.a@shadivyaha.io', name: 'Aarav Guest', passwordHash: pw, status: 'ACTIVE' },
  })
  await db.userRole.create({
    data: { userId: guestAccount.id, roleId: roleMap.get('GUEST')!, weddingId: weddingA.id },
  })
  await db.guest.update({
    where: { id: guests[0].id },
    data: { userId: guestAccount.id, govtIdType: 'AADHAAR', govtIdNumber: 'XXXX-XXXX-4321', govtIdUploadedAt: new Date() },
  })
  const vipAccount = await db.user.create({
    data: { email: 'vip.guest@shadivyaha.io', name: 'Vivaan VIP', passwordHash: pw, status: 'ACTIVE' },
  })
  await db.userRole.create({
    data: { userId: vipAccount.id, roleId: roleMap.get('VIP_GUEST')!, weddingId: weddingA.id },
  })
  await db.guest.update({
    where: { id: guests[1].id },
    data: { userId: vipAccount.id, govtIdType: 'PASSPORT', govtIdNumber: 'P1234567', govtIdUploadedAt: new Date() },
  })
  // Suspended user for tests.
  await db.user.create({
    data: { email: 'suspended@shadivyaha.io', name: 'Sam Suspended', passwordHash: pw, status: 'SUSPENDED' },
  })

  // ---------------- rooms ----------------
  console.log('⏳ seeding rooms…')
  const roomData = [
    { block: 'Palace Wing', number: '101', roomType: 'DELUXE', status: 'OCCUPIED', guestIdx: 0 },
    { block: 'Palace Wing', number: '102', roomType: 'DELUXE', status: 'OCCUPIED', guestIdx: 1 },
    { block: 'Palace Wing', number: '103', roomType: 'DELUXE', status: 'READY', guestIdx: null },
    { block: 'Garden Wing', number: '201', roomType: 'SUITE', status: 'OCCUPIED', guestIdx: 2 },
    { block: 'Garden Wing', number: '202', roomType: 'SUITE', status: 'READY', guestIdx: null },
    { block: 'Garden Wing', number: '203', roomType: 'VILLA', status: 'READY', guestIdx: null },
    { block: 'Lake Wing', number: '301', roomType: 'VILLA', status: 'CHECKOUT', guestIdx: 6 },
    { block: 'Lake Wing', number: '302', roomType: 'SUITE', status: 'OCCUPIED', guestIdx: 5 },
    { block: 'Lake Wing', number: '303', roomType: 'DELUXE', status: 'READY', guestIdx: null },
    { block: 'Lake Wing', number: '304', roomType: 'DELUXE', status: 'READY', guestIdx: null },
  ]
  for (const r of roomData) {
    await db.room.create({
      data: {
        weddingId: weddingA.id,
        block: r.block,
        number: r.number,
        roomType: r.roomType,
        status: r.status,
        guestId: r.guestIdx !== null ? guests[r.guestIdx].id : null,
      },
    })
  }

  // ---------------- tasks ----------------
  console.log('⏳ seeding tasks…')
  const taskData = [
    { title: 'Mehendi stage pre-light check', dept: 'PHOTO', status: 'IN_PROGRESS', priority: 'HIGH', assignee: photoStaff.id },
    { title: 'Couple portrait shot list signoff', dept: 'PHOTO', status: 'OPEN', priority: 'NORMAL', assignee: null },
    { title: 'Welcome hamper assembly (40 units)', dept: 'HOSPITALITY', status: 'IN_PROGRESS', priority: 'HIGH', assignee: null },
    { title: 'Room 103 mini-bar kosher stock', dept: 'HOSPITALITY', status: 'OPEN', priority: 'LOW', assignee: null },
    { title: 'Airport pickup batch 1 dispatch', dept: 'LOGISTICS', status: 'DONE', priority: 'URGENT', assignee: logisticsStaff.id },
    { title: 'Luggage trollies for train arrivals', dept: 'LOGISTICS', status: 'OPEN', priority: 'HIGH', assignee: logisticsStaff.id },
    { title: 'Mandap floral canopy install', dept: 'DECOR', status: 'IN_PROGRESS', priority: 'URGENT', assignee: null },
    { title: 'Sangeet LED wall rigging', dept: 'DECOR', status: 'BLOCKED', priority: 'HIGH', assignee: null },
    { title: 'Jain menu verification — banquet 2', dept: 'CATERING', status: 'OPEN', priority: 'HIGH', assignee: null },
    { title: 'Late-night chaat counter staffing', dept: 'CATERING', status: 'DONE', priority: 'NORMAL', assignee: null },
    { title: 'Sangeet soundcheck with artists', dept: 'ENTERTAINMENT', status: 'OPEN', priority: 'HIGH', assignee: null },
    { title: 'Pyro cue safety approval', dept: 'ENTERTAINMENT', status: 'BLOCKED', priority: 'URGENT', assignee: null },
    { title: 'Final guest list lock for security', dept: null, status: 'OPEN', priority: 'URGENT', assignee: null },
    { title: 'Vendor payment milestone 3', dept: null, status: 'IN_PROGRESS', priority: 'HIGH', assignee: null },
  ]
  for (const t of taskData) {
    await db.task.create({
      data: {
        weddingId: weddingA.id,
        departmentId: t.dept ? deptA.get(t.dept) : null,
        title: t.title,
        status: t.status,
        priority: t.priority,
        assignedToUserId: t.assignee,
        dueAt: d(0, 18),
      },
    })
  }

  // ---------------- vehicles & pickups ----------------
  console.log('⏳ seeding travel desk…')
  const vehicles: { id: string }[] = []
  for (const v of [
    { label: 'INNOVA-01', driver: 'Bhagat Singh', phone: '+919811100001', cap: 6, status: 'ON_TRIP' },
    { label: 'INNOVA-02', driver: 'Mohan Lal', phone: '+919811100002', cap: 6, status: 'AVAILABLE' },
    { label: 'TEMPO-TRAVELLER-01', driver: 'Karan Das', phone: '+919811100003', cap: 12, status: 'AVAILABLE' },
    { label: 'MERCEDES-E-01', driver: 'Faizal Khan', phone: '+919811100004', cap: 4, status: 'ON_TRIP' },
    { label: 'BUS-01', driver: 'Om Prakash', phone: '+919811100005', cap: 32, status: 'MAINTENANCE' },
    { label: 'BUS-02', driver: 'Dev Ram', phone: '+919811100006', cap: 32, status: 'AVAILABLE' },
  ]) {
    const created = await db.vehicle.create({
      data: {
        weddingId: weddingA.id,
        label: v.label,
        driverName: v.driver,
        driverPhone: v.phone,
        capacity: v.cap,
        status: v.status,
      },
    })
    vehicles.push({ id: created.id })
  }
  const pickupData = [
    { guestIdx: 0, direction: 'ARRIVAL', location: 'Jaipur Airport T2', status: 'COMPLETED', at: d(-1, 14, 0) },
    { guestIdx: 1, direction: 'ARRIVAL', location: 'Jaipur Airport T1', status: 'ASSIGNED', at: d(0, 9, 30) },
    { guestIdx: 2, direction: 'ARRIVAL', location: 'Jaipur Junction (Station)', status: 'EN_ROUTE', at: d(0, 11, 15) },
    { guestIdx: 3, direction: 'ARRIVAL', location: 'Jaipur Junction (Station)', status: 'PENDING', at: d(0, 16, 40) },
    { guestIdx: 4, direction: 'ARRIVAL', location: 'Jaipur Airport T2', status: 'DELAYED', at: d(0, 18, 5) },
    { guestIdx: 5, direction: 'DEPARTURE', location: 'Jaipur Airport T2', status: 'PENDING', at: d(2, 8, 0) },
    { guestIdx: 7, direction: 'ARRIVAL', location: 'Jaipur Junction (Station)', status: 'ASSIGNED', at: d(0, 13, 20) },
    { guestIdx: 9, direction: 'ARRIVAL', location: 'Jaipur Airport T2', status: 'PENDING', at: d(0, 21, 45) },
  ]
  for (let i = 0; i < pickupData.length; i++) {
    const p = pickupData[i]
    await db.pickup.create({
      data: {
        weddingId: weddingA.id,
        guestId: guests[p.guestIdx].id,
        vehicleId: i < 4 ? vehicles[i].id : null,
        pickupAt: p.at,
        location: p.location,
        direction: p.direction,
        status: p.status,
        assignedToUserId: i % 2 === 0 ? travelStaff.id : null,
      },
    })
  }

  // ---------------- broadcasts / minutes / showflow ----------------
  console.log('⏳ seeding broadcasts, minutes & showflow…')
  for (const b of [
    { title: 'Welcome to Jaipur!', body: 'Palace gates open at 4 PM. Your room keys await at the hospitality desk.', audience: 'ALL_GUESTS' },
    { title: 'Sangeet dress code', body: 'Golden hour glam — jewel tones only. Doors close at 7:30 PM sharp.', audience: 'ALL_GUESTS' },
    { title: 'VIP darshan slot', body: 'Your private mandap darshan is confirmed for 9:15 PM.', audience: 'VIP' },
    { title: 'Fleet standby roster', body: 'All drivers report to the palace porch 30 minutes before each slot.', audience: 'DEPARTMENTS' },
  ]) {
    await db.broadcast.create({
      data: { weddingId: weddingA.id, title: b.title, body: b.body, audience: b.audience, sentBy: adminSharma.id },
    })
  }
  for (const m of [
    { title: 'Vendor alignment — Dec 5', decisions: 'Mandap install moves to Dec 7 morning; decor team gets extra 4 hours; pyro cue needs fire-officer signoff.' },
    { title: 'Guest mobility review', decisions: 'Wheelchair assistance confirmed for Jaipur Junction arrivals; hospitality desk to stock 2 extra wheelchairs.' },
    { title: 'Menu lock — banquets', decisions: 'Jain counter moves beside the live chaat station; dessert timing shifts 15 minutes later.' },
  ]) {
    await db.minute.create({
      data: { weddingId: weddingA.id, meetingTitle: m.title, decisions: m.decisions, decidedBy: plannerUserPlaceholder() },
    })
  }
  function plannerUserPlaceholder() {
    return adminSharma.id
  }
  for (const s of [
    { ceremony: 'Mehendi', cue: 'Marigold courtyard gates open', hour: 15, dur: 120 },
    { ceremony: 'Sangeet', cue: 'House lights to amber; DJ cue 1', hour: 19, dur: 180 },
    { ceremony: 'Pheras', cue: 'Processional shehnai begins', hour: 21, dur: 90 },
    { ceremony: 'Vidaai', cue: 'Rose-petal shower release', hour: 23, dur: 30 },
    { ceremony: 'Farewell Brunch', cue: 'Palace lawns service start', hour: 10, dur: 150 },
    { ceremony: 'Reception', cue: 'Couple grand entrance', hour: 20, dur: 120 },
  ]) {
    await db.showflowItem.create({
      data: { weddingId: weddingA.id, ceremony: s.ceremony, cue: s.cue, startTime: d(1, s.hour), durationMin: s.dur, status: 'PLANNED' },
    })
  }

  // ---------------- audit samples ----------------
  console.log('⏳ seeding audit samples…')
  await db.auditLog.createMany({
    data: [
      { actorId: superAdmin.id, action: 'LOGIN', resource: 'auth', ip: '127.0.0.1', userAgent: 'seed' },
      { actorId: adminSharma.id, action: 'WEDDING_SWITCH', resource: 'wedding', resourceId: weddingA.id, weddingId: weddingA.id, ip: '127.0.0.1', userAgent: 'seed' },
      { actorId: adminSharma.id, action: 'GUEST_CREATE', resource: 'guest', resourceId: guests[3].id, weddingId: weddingA.id, ip: '127.0.0.1', userAgent: 'seed', newValue: guests[3].name },
      { actorId: adminSharma.id, action: 'GOVT_ID_ACCESS', resource: 'guest', resourceId: guests[0].id, weddingId: weddingA.id, ip: '127.0.0.1', userAgent: 'seed' },
      { actorId: adminSharma.id, action: 'BROADCAST_SEND', resource: 'broadcast', weddingId: weddingA.id, ip: '127.0.0.1', userAgent: 'seed', newValue: 'Welcome to Jaipur!' },
      { actorId: adminSharma.id, action: 'PERMISSION_GRANT', resource: 'temporary_permission', resourceId: logisticsStaff.id, weddingId: weddingA.id, departmentId: deptA.get('LOGISTICS')!, ip: '127.0.0.1', userAgent: 'seed', newValue: 'showflow.view (+7d)' },
    ],
  })

  console.log('✅ seed complete')
  console.log(`   demo password for every account: ${DEMO_PASSWORD}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
