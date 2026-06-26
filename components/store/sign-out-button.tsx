'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export function SignOutButton() {
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <button
      onClick={signOut}
      className="text-xs tracking-[0.1em] uppercase text-[var(--muted-foreground)] border border-[var(--border)] px-4 py-2 hover:border-[var(--foreground)] hover:text-[var(--foreground)] transition-colors"
    >
      Sair
    </button>
  )
}
