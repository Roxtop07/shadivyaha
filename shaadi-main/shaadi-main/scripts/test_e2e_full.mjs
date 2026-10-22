/**
 * Comprehensive Automated End-to-End Verification Script
 * 
 * Tests the complete flow from Frontend (http://localhost:3000) through Next.js rewrites
 * to FastAPI Backend (http://127.0.0.1:8000).
 */

const FRONTEND_URL = 'http://localhost:3000'
const BACKEND_URL = 'http://127.0.0.1:8000'

async function runTest() {
  console.log('====================================================')
  console.log('🚀 STARTING COMPREHENSIVE E2E VERIFICATION')
  console.log('====================================================\n')

  let passed = 0
  let failed = 0

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`)
      passed++
    } else {
      console.error(`  ❌ FAIL: ${message}`)
      failed++
    }
  }

  // 1. Check Frontend Availability
  console.log('--- 1. Testing Frontend Gateway ---')
  const feRes = await fetch(`${FRONTEND_URL}/signin`).catch((e) => null)
  assert(feRes && feRes.status === 200, `Frontend is accessible at ${FRONTEND_URL}/signin`)

  // 2. Staff Authentication via Frontend Proxy
  console.log('\n--- 2. Staff Login (via Frontend Proxy /api/v1/auth/staff/login) ---')
  const staffLoginRes = await fetch(`${FRONTEND_URL}/api/v1/auth/staff/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@shadivyaha.com', password: 'demo1234' }),
  })
  const staffAuth = await staffLoginRes.json()
  assert(staffLoginRes.status === 200, 'Staff login returns HTTP 200')
  assert(!!staffAuth.access_token, 'Staff JWT access token received')
  assert(staffAuth.principal?.role === 'owner', `Staff role is owner (${staffAuth.principal?.role})`)
  const staffToken = staffAuth.access_token

  // 3. Guest OTP Request & Verification
  console.log('\n--- 3. Guest Portal WhatsApp OTP Flow ---')
  const otpReqRes = await fetch(`${FRONTEND_URL}/api/v1/auth/guest/otp/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event_id: '66666666-6666-6666-6666-666666666666',
      phone: '+919810012345',
    }),
  })
  const otpReqData = await otpReqRes.json()
  assert(otpReqRes.status === 200, 'Guest OTP request returns HTTP 200')
  assert(!!otpReqData.dev_code, `Development OTP code received: ${otpReqData.dev_code}`)

  const otpVerifyRes = await fetch(`${FRONTEND_URL}/api/v1/auth/guest/otp/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event_id: '66666666-6666-6666-6666-666666666666',
      phone: '+919810012345',
      code: otpReqData.dev_code,
    }),
  })
  const guestAuth = await otpVerifyRes.json()
  assert(otpVerifyRes.status === 200, 'Guest OTP verify returns HTTP 200')
  assert(!!guestAuth.access_token, 'Guest JWT access token issued')
  assert(guestAuth.guest_name === 'Rajesh & Sunita Malhotra', `Authenticated as guest: ${guestAuth.guest_name}`)
  const guestToken = guestAuth.access_token

  // 4. Guest Portal Overview
  console.log('\n--- 4. Guest Portal Overview ---')
  const overviewRes = await fetch(`${FRONTEND_URL}/api/v1/portal/overview`, {
    headers: { Authorization: `Bearer ${guestToken}` },
  })
  const overview = await overviewRes.json()
  assert(overviewRes.status === 200, 'Portal overview returns HTTP 200')
  assert(overview.event?.name.includes('Aarav & Ananya'), `Wedding name: ${overview.event?.name}`)
  assert(overview.functions?.length > 0, `Ceremonies loaded: ${overview.functions?.length} functions`)

  const fn1 = overview.functions[0]
  const fn2 = overview.functions[1]

  // 5. Guest RSVP Submission & Persistence
  console.log('\n--- 5. Guest RSVP Persistence Test ---')
  const rsvpSubmitRes = await fetch(`${FRONTEND_URL}/api/v1/portal/rsvp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${guestToken}`,
    },
    body: JSON.stringify({
      function_rsvps: [
        { function_id: fn1.id, status: 'attending', confirmed_pax: 4, note: 'Wheelchair assistance requested' },
        { function_id: fn2.id, status: 'not_attending', confirmed_pax: 0, note: 'Resting at hotel' },
      ],
      dietary_preference: 'Strict Vegetarian (Jain/No Onion)',
      personal_wishes: 'Congratulations Aarav & Ananya from Malhotra family!',
    }),
  })
  assert(rsvpSubmitRes.status === 200, 'RSVP submission returns HTTP 200')

  // Verify saved RSVP persists on reload
  const rsvpGetRes = await fetch(`${FRONTEND_URL}/api/v1/portal/rsvp`, {
    headers: { Authorization: `Bearer ${guestToken}` },
  })
  const savedRsvp = await rsvpGetRes.json()
  assert(rsvpGetRes.status === 200, 'GET /portal/rsvp returns HTTP 200')
  const savedFn1 = savedRsvp.function_rsvps.find((f) => f.function_id === fn1.id)
  const savedFn2 = savedRsvp.function_rsvps.find((f) => f.function_id === fn2.id)
  assert(savedFn1?.status === 'attending' && savedFn1?.confirmed_pax === 4, 'Ceremony 1 preserved as ATTENDING with 4 pax')
  assert(savedFn2?.status === 'not_attending', 'Ceremony 2 preserved as NOT ATTENDING (no reset on reopen!)')
  assert(savedRsvp.dietary_preference === 'Strict Vegetarian (Jain/No Onion)', 'Dietary preference preserved')

  // 6. Guest Travel Submission & Persistence
  console.log('\n--- 6. Guest Travel Logistics Submission ---')
  const travelSubmitRes = await fetch(`${FRONTEND_URL}/api/v1/portal/travel`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${guestToken}`,
    },
    body: JSON.stringify({
      arrival_date: '2026-08-22',
      arrival_time: '11:45 AM',
      mode: 'flight',
      origin_city: 'New Delhi',
      carrier: 'Air India',
      service_number: 'AI-473',
      terminal: 'T2',
      pnr: 'DELJAI88',
      drive_arrangement: 'company_pickup',
      pax_travelling: 4,
      elders_count: 2,
      children_count: 0,
      luggage_details: '4 large bags, 2 cabin bags',
      special_requirements: 'Wheelchair assistance requested',
    }),
  })
  assert(travelSubmitRes.status === 200, 'Travel submission returns HTTP 200')

  const travelGetRes = await fetch(`${FRONTEND_URL}/api/v1/portal/travel`, {
    headers: { Authorization: `Bearer ${guestToken}` },
  })
  const savedTravel = await travelGetRes.json()
  assert(savedTravel.carrier === 'Air India', 'Travel carrier saved: Air India')
  assert(savedTravel.pnr === 'DELJAI88', 'Travel PNR saved: DELJAI88')
  assert(savedTravel.drive_arrangement === 'company_pickup', 'Chauffeur pickup requested')

  // 7. Guest Room Allocation View
  console.log('\n--- 7. Guest Room View ---')
  const roomRes = await fetch(`${FRONTEND_URL}/api/v1/portal/room`, {
    headers: { Authorization: `Bearer ${guestToken}` },
  })
  const roomData = await roomRes.json()
  assert(roomRes.status === 200, 'GET /portal/room returns HTTP 200')
  assert(typeof roomData.is_assigned === 'boolean', `Room assignment state is boolean (${roomData.is_assigned})`)
  assert(!!roomData.hospitality_phone, `Hospitality desk phone present: ${roomData.hospitality_phone}`)

  // 8. Admin Events List
  console.log('\n--- 8. Admin Events Management ---')
  const eventsRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events`, {
    headers: { Authorization: `Bearer ${staffToken}` },
  })
  const eventsList = await eventsRes.json()
  assert(eventsRes.status === 200, 'GET /admin/events returns HTTP 200')
  assert(eventsList.length > 0, `Events found: ${eventsList.length}`)
  const eventId = eventsList[0].id

  // 9. Admin Guests Management & Single Reminder
  console.log('\n--- 9. Admin Guests Management & WhatsApp Reminders ---')
  const guestsRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/guests`, {
    headers: { Authorization: `Bearer ${staffToken}` },
  })
  const guestsList = await guestsRes.json()
  assert(guestsRes.status === 200, 'GET /admin/events/{id}/guests returns HTTP 200')
  assert(guestsList.length > 0, `Guests loaded: ${guestsList.length}`)

  const targetGuest = guestsList[0]
  const remindRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/guests/${targetGuest.id}/remind`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${staffToken}` },
  })
  const remindData = await remindRes.json()
  assert(remindRes.status === 200, `Single-guest reminder dispatched to ${targetGuest.full_name}`)
  assert(remindData.channel === 'whatsapp', 'Dispatched through WhatsApp channel')

  // 10. Travel Desk: Live Pickups, Chauffeur Assignment & 7-Step SOP
  console.log('\n--- 10. Travel Desk Fleet Operations & SOP Checklist ---')
  const pickupsRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/travel/pickups`, {
    headers: { Authorization: `Bearer ${staffToken}` },
  })
  const pickups = await pickupsRes.json()
  assert(pickupsRes.status === 200, 'GET /travel/pickups returns HTTP 200')
  assert(pickups.length > 0, `Arrival pickups found: ${pickups.length}`)

  const targetPickup = pickups[0]
  // Assign Chauffeur
  const assignDriverRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/travel/pickups/${targetPickup.id}/assign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${staffToken}`,
    },
    body: JSON.stringify({
      driver_name: 'Rajveer Singh',
      driver_phone: '+919876500000',
      vehicle_number: 'RJ-14-EA-2026',
      pickup_point: 'Terminal 2, Bay 3',
    }),
  })
  const assignedPickup = await assignDriverRes.json()
  assert(assignDriverRes.status === 200, 'Chauffeur assigned successfully')
  assert(assignedPickup.driver_name === 'Rajveer Singh', 'Driver name saved: Rajveer Singh')
  assert(assignedPickup.vehicle_number === 'RJ-14-EA-2026', 'Vehicle number saved: RJ-14-EA-2026')

  // Toggle SOP Milestone (Step 1: reach_one_hour_early)
  const sopCode = targetPickup.sop_checklist?.[0]?.code || 'reach_one_hour_early'
  const toggleSopRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/travel/pickups/${targetPickup.id}/sop/${sopCode}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${staffToken}`,
    },
    body: JSON.stringify({ is_checked: true }),
  })
  const sopPickupText = await toggleSopRes.text()
  let sopPickup = {}
  try { sopPickup = JSON.parse(sopPickupText) } catch {}
  assert(toggleSopRes.status === 200, `SOP checklist step toggled successfully (status=${toggleSopRes.status}, body=${sopPickupText.slice(0, 80)})`)
  if (sopPickup?.sop_checklist) {
    const stepItem = sopPickup.sop_checklist.find((s) => s.code === sopCode)
    assert(stepItem?.is_checked === true, `SOP step '${sopCode}' is checked`)
    assert(!!stepItem?.checked_by_staff_name, `SOP stamped with staff member: ${stepItem?.checked_by_staff_name}`)
  }

  // 11. Hospitality Desk: Rooms Grid, Conflict Detection, Reassignment & Vacate
  console.log('\n--- 11. Hospitality Desk Room Operations ---')
  const roomsGridRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/rooms`, {
    headers: { Authorization: `Bearer ${staffToken}` },
  })
  const roomsGrid = await roomsGridRes.json()
  assert(roomsGridRes.status === 200, 'GET /admin/events/{id}/rooms returns HTTP 200')
  assert(roomsGrid.venues?.length > 0, `Venues found: ${roomsGrid.venues?.length}`)
  const hotelVenue = roomsGrid.venues[0]
  const roomToAssign = hotelVenue.rooms[0]

  // Find guest to assign
  const guestToAssign = guestsList[0]

  // Assign Room
  const assignRoomRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/rooms/assign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${staffToken}`,
    },
    body: JSON.stringify({
      room_id: roomToAssign.id,
      guest_id: guestToAssign.id,
      replace_existing: false,
    }),
  })
  assert(assignRoomRes.status === 200, `Room ${roomToAssign.room_number} assigned to ${guestToAssign.full_name}`)

  // Conflict Detection: try assigning another guest to same room without replace_existing
  const anotherGuest = guestsList[1]
  if (anotherGuest) {
    const conflictRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/rooms/assign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({
        room_id: roomToAssign.id,
        guest_id: anotherGuest.id,
        replace_existing: false,
      }),
    })
    assert(conflictRes.status === 409, 'Conflict detected when assigning occupied room without replacement (HTTP 409)')

    // Reassign with replace_existing: true
    const replaceRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/rooms/assign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({
        room_id: roomToAssign.id,
        guest_id: anotherGuest.id,
        replace_existing: true,
      }),
    })
    assert(replaceRes.status === 200, 'Reassigned occupied room with replace_existing: true')
  }

  // Vacate Room
  const vacateRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/rooms/vacate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${staffToken}`,
    },
    body: JSON.stringify({ room_id: roomToAssign.id }),
  })
  const vacateData = await vacateRes.json()
  assert(vacateRes.status === 200, 'Vacate room returns HTTP 200')
  assert(vacateData.success === true, 'Room vacated successfully')

  // 12. Communications Desk: Bulk Reminders, Direct Message, Simulator & Notifications Audit
  console.log('\n--- 12. WhatsApp Communications Hub ---')
  // Bulk RSVP Reminders
  const bulkRemindRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/whatsapp/trigger-rsvp-reminders`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${staffToken}` },
  })
  const bulkData = await bulkRemindRes.json()
  assert(bulkRemindRes.status === 200, 'Bulk WhatsApp reminders executed')
  assert(typeof bulkData.dispatched_count === 'number', `Dispatched count reported: ${bulkData.dispatched_count}`)

  // Direct Message to Guest
  const directMsgRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/whatsapp/send-to-guest`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${staffToken}`,
    },
    body: JSON.stringify({
      guest_id: targetGuest.id,
      message: 'Namaste! We look forward to welcoming you to Jaipur tomorrow.',
      purpose: 'custom',
    }),
  })
  assert(directMsgRes.status === 200, 'Direct custom WhatsApp message dispatched to guest')

  // Inbound Guest Reply Simulator
  const simReplyRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/whatsapp/simulate-guest-reply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${staffToken}`,
    },
    body: JSON.stringify({
      from_phone: targetGuest.phone,
      text: 'YES, 4 of us will attend the wedding with great pleasure!',
    }),
  })
  const simData = await simReplyRes.json()
  assert(simReplyRes.status === 200, 'Guest reply NLP simulation executed successfully')
  assert(simData.action === 'rsvp_auto_confirmed', `Inbound message parser auto-confirmed RSVP (${simData.action})`)
  assert(simData.new_rsvp_status === 'attending', `New RSVP status: ${simData.new_rsvp_status}`)

  // Notifications Delivery Audit Log
  const notifLogRes = await fetch(`${FRONTEND_URL}/api/v1/admin/events/${eventId}/notifications`, {
    headers: { Authorization: `Bearer ${staffToken}` },
  })
  const notifLogs = await notifLogRes.json()
  assert(notifLogRes.status === 200, 'GET /notifications returns HTTP 200')
  assert(notifLogs.length > 0, `WhatsApp audit log has ${notifLogs.length} tracked dispatches`)

  console.log('\n====================================================')
  console.log(`SUMMARY: ${passed} PASSED, ${failed} FAILED`)
  console.log('====================================================')

  if (failed > 0) {
    process.exit(1)
  }
}

runTest().catch((err) => {
  console.error('Fatal test error:', err)
  process.exit(1)
})
