import { redirect } from 'next/navigation'

/** Showflow is now the wedding Timeline. */
export default function ShowflowPage() {
  redirect('/dashboard/timeline')
}
