/**
 * Database client shim — wraps in-memory mock collections so legacy prisma-style calls
 * continue to work smoothly without SQLite or PostgreSQL.
 */

import {
  MOCK_USERS,
  MOCK_WEDDINGS,
  MOCK_GUESTS,
  MOCK_ROOMS,
  MOCK_TASKS,
  MOCK_VEHICLES,
  MOCK_PICKUPS,
  MOCK_BROADCASTS,
  MOCK_MINUTES,
  MOCK_SHOWFLOW,
  MOCK_AUDITS,
  MOCK_DEPARTMENTS,
  type MockGuest,
  type MockRoom,
  type MockTask,
  type MockPickup,
  type MockBroadcast,
  type MockMinute,
  type MockShowflow,
  type MockAudit,
  updateMockUserRole,
} from './mockDb'

export const db = {
  user: {
    findUnique: async ({ where }: { where: { email?: string; id?: string } }) => {
      if (where.email) {
        return MOCK_USERS.find((u) => u.email.toLowerCase() === where.email?.toLowerCase()) ?? null
      }
      return MOCK_USERS.find((u) => u.id === where.id) ?? null
    },
    findMany: async (_args?: any) => {
      return MOCK_USERS.map((u) => ({
        ...u,
        roles: (u.roles || []).map((r) => ({
          role: { key: r.roleKey, name: r.roleKey.replace('_', ' '), tier: 'STAFF' },
          wedding: { name: 'Sharma Wedding 2026' },
          department: null,
        })),
      }))
    },
    count: async (_args?: any) => MOCK_USERS.length,
    create: async ({ data }: { data: any }) => {
      const newUser = { id: `u-${Date.now()}`, ...data, roles: [] }
      MOCK_USERS.push(newUser)
      return newUser
    },
  },

  wedding: {
    findUnique: async ({ where }: { where: { id?: string; slug?: string } }) => {
      if (where.id) return MOCK_WEDDINGS.find((w) => w.id === where.id) ?? null
      return MOCK_WEDDINGS.find((w) => w.slug === where.slug) ?? null
    },
    findMany: async (_args?: any) => MOCK_WEDDINGS,
    count: async (args?: any) => {
      if (args?.where?.status) {
        return MOCK_WEDDINGS.filter((w) => w.status === args.where.status).length
      }
      return MOCK_WEDDINGS.length
    },
  },

  department: {
    findMany: async (args?: any) => {
      if (args?.where?.weddingId) {
        return MOCK_DEPARTMENTS.filter((d) => d.weddingId === args.where.weddingId).map((d) => ({
          ...d,
          _count: { tasks: MOCK_TASKS.filter((t) => t.departmentId === d.id).length },
        }))
      }
      return MOCK_DEPARTMENTS
    },
    findUnique: async ({ where }: { where: { id: string } }) => {
      return MOCK_DEPARTMENTS.find((d) => d.id === where.id) ?? null
    },
  },

  guest: {
    findUnique: async ({ where }: { where: any; select?: any; include?: any }) => {
      const g = where.id
        ? MOCK_GUESTS.find((item) => item.id === where.id)
        : MOCK_GUESTS.find((item) => item.userId === where.userId)
      if (!g) return null
      return {
        ...g,
        room: g.room ?? null,
        pickups: MOCK_PICKUPS.filter((p) => p.guestId === g.id),
        _count: { pickups: MOCK_PICKUPS.filter((p) => p.guestId === g.id).length },
      }
    },
    findFirst: async ({ where }: { where: any }) => {
      const g = MOCK_GUESTS.find((item) => {
        if (where.userId && item.userId !== where.userId) return false
        if (where.weddingId && item.weddingId !== where.weddingId) return false
        return true
      })
      return g ?? null
    },
    findMany: async (args?: any) => {
      let list = [...MOCK_GUESTS]
      if (args?.where?.weddingId) {
        list = list.filter((g) => g.weddingId === args.where.weddingId)
      }
      if (args?.where?.rsvpStatus) {
        list = list.filter((g) => g.rsvpStatus === args.where.rsvpStatus)
      }
      return list.map((g) => ({
        ...g,
        room: g.room ?? null,
        _count: { pickups: MOCK_PICKUPS.filter((p) => p.guestId === g.id).length },
      }))
    },
    count: async (args?: any) => {
      let list = MOCK_GUESTS
      if (args?.where?.weddingId) list = list.filter((g) => g.weddingId === args.where.weddingId)
      if (args?.where?.rsvpStatus) list = list.filter((g) => g.rsvpStatus === args.where.rsvpStatus)
      return list.length
    },
    create: async ({ data }: { data: any }) => {
      const g: MockGuest = {
        id: `g-${Date.now()}`,
        weddingId: data.weddingId,
        name: data.name,
        phone: data.phone,
        email: data.email ?? null,
        city: data.city ?? null,
        category: data.category ?? 'STANDARD',
        rsvpStatus: data.rsvpStatus ?? 'PENDING',
        arrivalMode: data.arrivalMode ?? null,
        notes: data.notes ?? null,
        room: null,
      }
      MOCK_GUESTS.push(g)
      return g
    },
    update: async ({ where, data }: { where: { id: string }; data: any; select?: any }) => {
      const idx = MOCK_GUESTS.findIndex((g) => g.id === where.id)
      if (idx !== -1) {
        MOCK_GUESTS[idx] = { ...MOCK_GUESTS[idx], ...data }
        return MOCK_GUESTS[idx]
      }
      return { id: where.id, ...data }
    },
    delete: async ({ where }: { where: { id: string } }) => {
      const idx = MOCK_GUESTS.findIndex((g) => g.id === where.id)
      if (idx !== -1) MOCK_GUESTS.splice(idx, 1)
      return { id: where.id }
    },
  },

  room: {
    findMany: async (args?: any) => {
      let list = [...MOCK_ROOMS]
      if (args?.where?.weddingId) list = list.filter((r) => r.weddingId === args.where.weddingId)
      return list
    },
    count: async (args?: any) => {
      let list = MOCK_ROOMS
      if (args?.where?.weddingId) list = list.filter((r) => r.weddingId === args.where.weddingId)
      if (args?.where?.status) list = list.filter((r) => r.status === args.where.status)
      return list.length
    },
    updateMany: async (_args?: any) => ({ count: 1 }),
  },

  task: {
    findMany: async (args?: any) => {
      let list = [...MOCK_TASKS]
      if (args?.where?.weddingId) list = list.filter((t) => t.weddingId === args.where.weddingId)
      if (args?.where?.departmentId) list = list.filter((t) => t.departmentId === args.where.departmentId)
      if (args?.where?.assignedToUserId) list = list.filter((t) => t.assignedToUserId === args.where.assignedToUserId)
      return list
    },
    count: async (args?: any) => {
      let list = MOCK_TASKS
      if (args?.where?.weddingId) list = list.filter((t) => t.weddingId === args.where.weddingId)
      if (args?.where?.departmentId) list = list.filter((t) => t.departmentId === args.where.departmentId)
      if (args?.where?.status) {
        if (typeof args.where.status === 'string') list = list.filter((t) => t.status === args.where.status)
        else if (args.where.status?.in) list = list.filter((t) => args.where.status.in.includes(t.status))
      }
      return list.length
    },
    create: async ({ data }: { data: any }) => {
      const task: MockTask = { id: `t-${Date.now()}`, ...data }
      MOCK_TASKS.push(task)
      return task
    },
    update: async ({ where, data }: { where: { id: string }; data: any }) => {
      const idx = MOCK_TASKS.findIndex((t) => t.id === where.id)
      if (idx !== -1) {
        MOCK_TASKS[idx] = { ...MOCK_TASKS[idx], ...data }
        return MOCK_TASKS[idx]
      }
      return null
    },
  },

  pickup: {
    findUnique: async ({ where }: { where: any; include?: any; select?: any }) => {
      return MOCK_PICKUPS.find((p) => p.id === where.id) ?? null
    },
    findMany: async (args?: any) => {
      let list = [...MOCK_PICKUPS]
      if (args?.where?.weddingId) list = list.filter((p) => p.weddingId === args.where.weddingId)
      if (args?.where?.direction) list = list.filter((p) => p.direction === args.where.direction)
      if (args?.where?.assignedToUserId) list = list.filter((p) => p.assignedToUserId === args.where.assignedToUserId)
      return list
    },
    count: async (args?: any) => {
      let list = MOCK_PICKUPS
      if (args?.where?.weddingId) list = list.filter((p) => p.weddingId === args.where.weddingId)
      if (args?.where?.status) {
        if (typeof args.where.status === 'string') list = list.filter((p) => p.status === args.where.status)
        else if (args.where.status?.in) list = list.filter((p) => args.where.status.in.includes(p.status))
      }
      if (args?.where?.direction) list = list.filter((p) => p.direction === args.where.direction)
      return list.length
    },
    update: async ({ where, data }: { where: { id: string }; data: any }) => {
      const idx = MOCK_PICKUPS.findIndex((p) => p.id === where.id)
      if (idx !== -1) {
        MOCK_PICKUPS[idx] = { ...MOCK_PICKUPS[idx], ...data }
        return MOCK_PICKUPS[idx]
      }
      return { id: where.id, ...data }
    },
    deleteMany: async ({ where }: { where: { guestId?: string } }) => {
      if (where.guestId) {
        const remaining = MOCK_PICKUPS.filter((p) => p.guestId !== where.guestId)
        MOCK_PICKUPS.length = 0
        MOCK_PICKUPS.push(...remaining)
      }
      return { count: 1 }
    },
  },

  vehicle: {
    findMany: async (args?: any) => {
      if (args?.where?.weddingId) return MOCK_VEHICLES.filter((v) => v.weddingId === args.where.weddingId)
      return MOCK_VEHICLES
    },
    count: async (args?: any) => {
      let list = MOCK_VEHICLES
      if (args?.where?.weddingId) list = list.filter((v) => v.weddingId === args.where.weddingId)
      if (args?.where?.status) list = list.filter((v) => v.status === args.where.status)
      return list.length
    },
  },

  broadcast: {
    findMany: async (args?: any) => {
      let list = [...MOCK_BROADCASTS]
      if (args?.where?.weddingId) list = list.filter((b) => b.weddingId === args.where.weddingId)
      return list
    },
    create: async ({ data }: { data: any }) => {
      const b: MockBroadcast = {
        id: `b-${Date.now()}`,
        weddingId: data.weddingId,
        title: data.title,
        body: data.body,
        audience: data.audience,
        sentAt: new Date().toISOString(),
      }
      MOCK_BROADCASTS.unshift(b)
      return b
    },
  },

  minute: {
    findMany: async (args?: any) => {
      if (args?.where?.weddingId) {
        const found = MOCK_MINUTES.filter((m) => m.weddingId === args.where.weddingId)
        if (found.length > 0) return found
        return MOCK_MINUTES.map((m) => ({ ...m, weddingId: args.where.weddingId }))
      }
      return MOCK_MINUTES
    },
    count: async (_args?: any) => MOCK_MINUTES.length,
    create: async ({ data }: { data: any }) => {
      const m: MockMinute = {
        id: `m-${Date.now()}`,
        weddingId: data.weddingId,
        meetingTitle: data.meetingTitle,
        decisions: data.decisions,
        decidedBy: data.decidedBy || 'Coordinator',
        createdAt: new Date().toISOString(),
      }
      MOCK_MINUTES.unshift(m)
      return m
    },
  },

  showflowItem: {
    findMany: async (args?: any) => {
      if (args?.where?.weddingId) {
        const found = MOCK_SHOWFLOW.filter((s) => s.weddingId === args.where.weddingId)
        if (found.length > 0) return found
        return MOCK_SHOWFLOW.map((s) => ({ ...s, weddingId: args.where.weddingId }))
      }
      return MOCK_SHOWFLOW
    },
    count: async (_args?: any) => MOCK_SHOWFLOW.length,
    create: async ({ data }: { data: any }) => {
      const sf: MockShowflow = {
        id: `sf-${Date.now()}`,
        weddingId: data.weddingId,
        ceremony: data.ceremony,
        cue: data.cue,
        startTime: data.startTime,
        durationMin: Number(data.durationMin || 60),
        status: data.status || 'PLANNED',
      }
      MOCK_SHOWFLOW.push(sf)
      return sf
    },
    update: async ({ where, data }: { where: { id: string }; data: any }) => {
      const idx = MOCK_SHOWFLOW.findIndex((s) => s.id === where.id)
      if (idx !== -1) {
        MOCK_SHOWFLOW[idx] = { ...MOCK_SHOWFLOW[idx], ...data }
        return MOCK_SHOWFLOW[idx]
      }
      return null
    },
  },

  auditLog: {
    findMany: async (args?: any) => {
      let list = [...MOCK_AUDITS]
      if (args?.where?.weddingId) list = list.filter((a) => a.weddingId === args.where.weddingId)
      return list
    },
    create: async ({ data }: { data: any }) => {
      const a: MockAudit = {
        id: `aud-${Date.now()}`,
        ...data,
        createdAt: new Date().toISOString(),
        actor: null,
      }
      MOCK_AUDITS.unshift(a)
      return a
    },
  },

  userRole: {
    count: async (_args?: any) => 12,
    findMany: async (_args?: any) => [],
    deleteMany: async (_args?: any) => ({ count: 1 }),
    create: async ({ data }: { data: any }) => {
      if (data?.userId && (data?.roleId || data?.roleKey)) {
        const key = data.roleKey || (data.roleId?.startsWith('r-') ? data.roleId.replace('r-', '') : data.roleId)
        updateMockUserRole(data.userId, key)
      }
      return data
    },
  },
  role: {
    findMany: async (_args?: any) => [
      { id: 'r1', key: 'WEDDING_ADMIN', name: 'Wedding Admin', tier: 'WEDDING' },
      { id: 'r2', key: 'PLANNER', name: 'Wedding Planner', tier: 'WEDDING' },
      { id: 'r3', key: 'GUEST', name: 'Guest', tier: 'GUEST' },
    ],
    findUnique: async ({ where }: { where: { key?: string; id?: string } }) => {
      return {
        id: `r-${where.key || 'role'}`,
        key: where.key || 'coordinator',
        name: where.key || 'Coordinator',
        tier: 'WEDDING',
      }
    },
  },
}