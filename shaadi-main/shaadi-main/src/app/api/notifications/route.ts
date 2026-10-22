import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/rbac/api'

export interface RealtimeNotification {
  id: string
  weddingId: string
  title: string
  message: string
  category: 'rsvp' | 'travel' | 'room' | 'broadcast' | 'system'
  timestamp: string
  read: boolean
  link?: string
}

import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function resolveWeddingId(
  requestedId: string | null,
  ctxWeddingId: string | null | undefined,
  authHeaders: Record<string, string>
): Promise<string | null> {
  if (requestedId && UUID_REGEX.test(requestedId)) {
    return requestedId
  }
  if (ctxWeddingId && UUID_REGEX.test(ctxWeddingId)) {
    return ctxWeddingId
  }

  // Resolve dynamically from backend visible events
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/admin/events`, {
      headers: authHeaders,
      cache: 'no-store',
    })
    if (res.ok) {
      const events = await res.json()
      if (Array.isArray(events) && events.length > 0 && events[0]?.id) {
        return events[0].id
      }
    }
  } catch (err: any) {
    console.warn('Events resolution warning:', err.message)
  }

  return null
}

export const GET = withAuth(async (ctx, req) => {
  const url = new URL(req.url)
  const authHeaders = await getBackendAuthHeadersAsync(req)
  const targetWeddingId = await resolveWeddingId(
    url.searchParams.get('weddingId'),
    ctx.activeWeddingId,
    authHeaders
  )

  if (!targetWeddingId) {
    return NextResponse.json({
      notifications: [],
      unreadCount: 0,
    })
  }

  try {
    const backendRes = await fetch(
      `${BACKEND_URL}/api/v1/admin/events/${targetWeddingId}/notifications`,
      {
        headers: authHeaders,
        cache: 'no-store',
      }
    )

    if (backendRes.ok) {
      const list = await backendRes.json()
      const notifications: RealtimeNotification[] = (list || []).map((m: any) => {
        let category: RealtimeNotification['category'] = 'rsvp'
        let title = 'RSVP & WhatsApp Reminder'
        const p = (m.purpose || '').toLowerCase()
        if (p.includes('rsvp')) {
          category = 'rsvp'
          title = 'RSVP Invitation Dispatched'
        } else if (p.includes('room') || p.includes('hotel')) {
          category = 'room'
          title = 'Room Allocation Alert'
        } else if (p.includes('pickup') || p.includes('travel') || p.includes('chauffeur')) {
          category = 'travel'
          title = 'Chauffeur Dispatch'
        }

        const isRead = Boolean(m.read_at || m.status === 'read')

        return {
          id: m.id,
          weddingId: m.event_id || targetWeddingId,
          title,
          message: m.body || `WhatsApp sent to ${m.guest_name || 'Guest'} (${m.to_phone || ''})`,
          category,
          timestamp: m.created_at || new Date().toISOString(),
          read: isRead,
          link:
            category === 'rsvp'
              ? '/dashboard/guests'
              : category === 'travel'
              ? '/dashboard/travel'
              : category === 'room'
              ? '/dashboard/hospitality'
              : '/dashboard/inbox',
        }
      })

      const unreadCount = notifications.filter((n) => !n.read).length
      return NextResponse.json({
        notifications,
        unreadCount,
      })
    }
  } catch (err: any) {
    console.warn('Real notifications fetch warning:', err.message)
  }

  return NextResponse.json({
    notifications: [],
    unreadCount: 0,
  })
})

export const POST = withAuth(async (ctx, req) => {
  const url = new URL(req.url)
  const authHeaders = await getBackendAuthHeadersAsync(req)
  const targetWeddingId = await resolveWeddingId(
    url.searchParams.get('weddingId'),
    ctx.activeWeddingId,
    authHeaders
  )

  if (!targetWeddingId) {
    return NextResponse.json({ error: 'No active wedding found' }, { status: 400 })
  }

  const body = await req.json().catch(() => ({}))

  try {
    if (body.action === 'mark_all_read') {
      const backendRes = await fetch(
        `${BACKEND_URL}/api/v1/admin/events/${targetWeddingId}/notifications/mark-all-read`,
        {
          method: 'POST',
          headers: authHeaders,
        }
      )
      if (backendRes.ok) {
        return NextResponse.json({ success: true, unreadCount: 0 })
      }
    }

    if (body.action === 'mark_read' && body.id) {
      const backendRes = await fetch(
        `${BACKEND_URL}/api/v1/admin/events/${targetWeddingId}/notifications/${body.id}/read`,
        {
          method: 'POST',
          headers: authHeaders,
        }
      )
      if (backendRes.ok) {
        return NextResponse.json({ success: true })
      }
    }

    if (body.action === 'create' && body.message) {
      const backendRes = await fetch(
        `${BACKEND_URL}/api/v1/admin/events/${targetWeddingId}/notifications`,
        {
          method: 'POST',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            body: body.message,
            guest_id: body.guest_id || null,
            to_phone: body.to_phone || null,
            purpose: body.purpose || 'CUSTOM',
          }),
        }
      )
      if (backendRes.ok) {
        const created = await backendRes.json()
        return NextResponse.json({ success: true, notification: created })
      }
    }
  } catch (err: any) {
    console.warn('Notification mutation backend error:', err.message)
  }

  return NextResponse.json({ success: true })
})
