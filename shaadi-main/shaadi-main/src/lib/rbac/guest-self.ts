/**
 * Guest self-service data — zero DB dependency, reads from mockDb.
 */

import { MOCK_GUESTS, MOCK_PICKUPS, MOCK_BROADCASTS, MOCK_SHOWFLOW, MOCK_WEDDINGS } from '../mockDb'
import type { AuthContext } from './authorize'

export async function getGuestSelfData(ctx: AuthContext) {
  const guest = MOCK_GUESTS.find((g) => g.id === ctx.guestRecordId || g.userId === ctx.user.id || g.email === ctx.user.email)

  if (!guest) {
    return {
      available: false as const,
      message: 'Your wedding information will appear here once available.',
    }
  }

  const pickups = MOCK_PICKUPS.filter((p) => p.guestId === guest.id)
  const announcements = MOCK_BROADCASTS.filter((b) => b.weddingId === guest.weddingId)
  const schedule = MOCK_SHOWFLOW.filter((s) => s.weddingId === guest.weddingId)
  const wedding = MOCK_WEDDINGS.find((w) => w.id === guest.weddingId) ?? MOCK_WEDDINGS[0]

  return {
    available: true as const,
    wedding,
    guest: {
      id: guest.id,
      name: guest.name,
      category: guest.category,
      rsvpStatus: guest.rsvpStatus,
      arrivalAt: guest.arrivalAt ?? null,
      departureAt: guest.departureAt ?? null,
      room: guest.room ?? null,
      hasGovtId: Boolean(guest.govtIdNumber),
      govtIdType: guest.govtIdType ?? null,
    },
    pickups,
    announcements,
    schedule,
  }
}
