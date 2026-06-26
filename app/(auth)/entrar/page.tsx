'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, Suspense } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})
type FormData = z.infer<typeof schema>

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') ?? '/conta'
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })
    if (error) {
      toast.error('E-mail ou senha incorretos')
      setLoading(false)
      return
    }
    router.push(redirectTo)
    router.refresh()
  }

  return (
    <div className="w-full max-w-sm">
      <h1 className="font-serif text-3xl font-light text-center mb-2">Entrar</h1>
      <p className="text-sm text-[var(--muted-foreground)] text-center mb-8">
        Acesse sua conta para acompanhar seus pedidos
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <input
            {...register('email')}
            type="email"
            placeholder="E-mail"
            className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white"
          />
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <input
            {...register('password')}
            type="password"
            placeholder="Senha"
            className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white"
          />
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
        </div>

        <div className="flex justify-end">
          <Link href="/esqueci-senha" className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] underline underline-offset-4">
            Esqueci minha senha
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[var(--primary)] text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-60"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="text-sm text-center text-[var(--muted-foreground)] mt-6">
        Não tem conta?{' '}
        <Link href="/cadastrar" className="text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--primary)]">
          Criar conta
        </Link>
      </p>
    </div>
  )
}

export default function EntrarPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
