'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/conta`,
    })
    setLoading(false)
    if (error) {
      toast.error(error.message)
      return
    }
    setSent(true)
  }

  if (sent) {
    return (
      <div className="w-full max-w-sm text-center">
        <h1 className="font-serif text-3xl font-light mb-4">E-mail enviado</h1>
        <p className="text-sm text-[var(--muted-foreground)] mb-6">
          Enviamos um link de recuperação para <span className="text-[var(--foreground)] font-medium">{email}</span>.
          Verifique também a caixa de spam.
        </p>
        <Link href="/entrar" className="text-sm underline underline-offset-4 text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
          Voltar para o login
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-sm">
      <h1 className="font-serif text-3xl font-light text-center mb-2">Recuperar Senha</h1>
      <p className="text-sm text-[var(--muted-foreground)] text-center mb-8">
        Informe seu e-mail para receber o link de recuperação.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Seu e-mail"
          required
          className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[var(--primary)] text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-60"
        >
          {loading ? 'Enviando...' : 'Enviar Link'}
        </button>
      </form>

      <p className="text-sm text-center text-[var(--muted-foreground)] mt-6">
        <Link href="/entrar" className="underline underline-offset-4 hover:text-[var(--foreground)]">
          Voltar para o login
        </Link>
      </p>
    </div>
  )
}
