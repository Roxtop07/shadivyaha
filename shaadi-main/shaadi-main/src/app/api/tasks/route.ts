import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, requireWeddingScope, HttpError } from '@/lib/rbac/authorize'

/**
 * GET /api/tasks?weddingId=&departmentId=&mine=1
 * Data-level RBAC:
 *  - task.view required
 *  - department-scoped users (heads/staff) only receive THEIR departments' tasks
 *  - ?mine=1 → only tasks assigned to the caller
 */
export const GET = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'task.view')) {
    return denyWithAudit(ctx, 'task.view', 'tasks', meta)
  }
  try {
    const url = new URL(req.url)
    const weddingId = requireWeddingScope(ctx, url.searchParams.get('weddingId'))
    const mine = url.searchParams.get('mine') === '1'
    const requestedDept = url.searchParams.get('departmentId')

    const membership = ctx.memberships.find((m) => m.weddingId === weddingId)
    const myDeptIds = membership?.departments.map((d) => d.departmentId) ?? []

    let deptFilter: string | string[] | undefined
    if (requestedDept) {
      // Cross-department access is rejected server-side.
      if (myDeptIds.length > 0 && !myDeptIds.includes(requestedDept)) {
        return NextResponse.json({ error: 'No access to this department' }, { status: 403 })
      }
      deptFilter = requestedDept
    } else if (myDeptIds.length > 0) {
      deptFilter = myDeptIds
    }

    const tasks = await db.task.findMany({
      where: {
        weddingId,
        ...(deptFilter ? { departmentId: Array.isArray(deptFilter) ? { in: deptFilter } : deptFilter } : {}),
        ...(mine ? { assignedToUserId: ctx.user.id } : {}),
      },
      orderBy: [{ status: 'asc' }, { priority: 'desc' }],
      include: {
        department: { select: { type: true, name: true } },
      },
    })

    return NextResponse.json({ weddingId, count: tasks.length, tasks })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})

/**
 * POST /api/tasks
 * Create a new task for a wedding department.
 */
export const POST = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'task.create') && !can(ctx, 'department.view')) {
    return denyWithAudit(ctx, 'task.create', 'tasks', meta)
  }
  try {
    const body = await req.json().catch(() => ({}))
    const weddingId = requireWeddingScope(ctx, body.weddingId)
    const task = await db.task.create({
      data: {
        weddingId,
        title: body.title || 'Operational Task',
        priority: body.priority || 'MEDIUM',
        status: 'IN_PROGRESS',
        assignedToUserId: body.assignedToUserId || ctx.user.id,
        departmentId: body.departmentId || 'dept-decor',
      },
    })
    return NextResponse.json({ task }, { status: 201 })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})

/**
 * PATCH /api/tasks
 * Update task status or details.
 */
export const PATCH = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'task.update') && !can(ctx, 'department.view')) {
    return denyWithAudit(ctx, 'task.update', 'tasks', meta)
  }
  try {
    const body = await req.json().catch(() => ({}))
    const { id, status, priority, title } = body
    if (!id) {
      return NextResponse.json({ error: 'Task id is required' }, { status: 400 })
    }

    const updated = await db.task.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
        ...(title ? { title } : {}),
      },
    })
    return NextResponse.json({ task: updated })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})
