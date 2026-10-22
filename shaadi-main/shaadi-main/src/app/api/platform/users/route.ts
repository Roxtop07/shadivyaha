import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can } from '@/lib/rbac/authorize'
import { updateMockUserRole } from '@/lib/mockDb'

/**
 * GET /api/platform/users — user administration with data-level scoping:
 *  - platform.users (platform tier) → full user directory
 *  - user.view (wedding admins) → ONLY users holding roles in weddings the
 *    caller can access — no cross-tenant leakage
 */
export const GET = withAuth(async (ctx, _req, meta) => {
  if (!can(ctx, 'platform.users') && !can(ctx, 'user.view')) {
    return denyWithAudit(ctx, 'platform.users', 'platform/users', meta)
  }

  const isPlatform = can(ctx, 'platform.users')

  // Non-platform callers only see users scoped to their accessible weddings.
  const visibleUserIds = isPlatform
    ? null
    : await db.userRole.findMany({
        where: { weddingId: { in: ctx.memberships.map((m) => m.weddingId) } },
        select: { userId: true },
        distinct: ['userId'],
      }).then((rows: any[]) => rows.map((r: any) => r.userId))

  const users = await db.user.findMany({
    where: visibleUserIds ? { id: { in: visibleUserIds } } : {},
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      createdAt: true,
      roles: {
        include: {
          role: { select: { key: true, name: true, tier: true } },
          wedding: { select: { name: true } },
          department: { select: { type: true, name: true } },
        },
      },
    },
  })

  return NextResponse.json({
    count: users.length,
    scope: isPlatform ? 'platform' : 'wedding',
    users,
    canSuspend: can(ctx, 'user.suspend'),
    canAssignRoles: can(ctx, 'role.assign'),
  })
})

export const POST = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'role.assign') && !ctx.isPlatformAdmin) {
    return denyWithAudit(ctx, 'role.assign', 'platform/users', meta)
  }

  const body = await req.json()
  const { userId, roleKey, weddingId, departmentId } = body

  if (!userId || !roleKey) {
    return NextResponse.json({ error: 'Missing userId or roleKey' }, { status: 400 })
  }

  // Update in mock store
  updateMockUserRole(userId, roleKey)

  const targetWeddingId = weddingId || ctx.activeWeddingId

  // Remove existing role in this scope
  await db.userRole.deleteMany({
    where: {
      userId,
      ...(targetWeddingId ? { weddingId: targetWeddingId } : {}),
    },
  })

  // Assign new role
  const role = await db.role.findUnique({ where: { key: roleKey } })
  if (role) {
    await db.userRole.create({
      data: {
        userId,
        roleId: role.id,
        roleKey,
        weddingId: targetWeddingId,
        departmentId: departmentId || null,
      },
    })
  }

  await db.auditLog.create({
    data: {
      actorId: ctx.user.id,
      action: 'ROLE_ASSIGNED',
      resource: 'USER',
      resourceId: userId,
      weddingId: targetWeddingId,
      newValue: roleKey,
      ip: meta.ip,
    },
  })

  return NextResponse.json({ success: true, userId, roleKey })
})

