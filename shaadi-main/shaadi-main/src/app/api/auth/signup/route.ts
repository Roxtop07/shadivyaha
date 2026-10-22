import { NextResponse } from 'next/server'

/** Self-sign-up is disabled: accounts are created by the wedding admin. */
export async function POST() {
  return NextResponse.json(
    { error: 'Accounts are created by your wedding admin. Guests sign in with a WhatsApp code.' },
    { status: 410 }
  )
}
