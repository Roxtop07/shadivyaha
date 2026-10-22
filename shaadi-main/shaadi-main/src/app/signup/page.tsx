import { redirect } from 'next/navigation'

/**
 * There is no public self-sign-up: team accounts are created by the wedding
 * admin and guests sign in with a WhatsApp code. Old links land on sign-in.
 */
export default function SignupPage() {
  redirect('/signin')
}
