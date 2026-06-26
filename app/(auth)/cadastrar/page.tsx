'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})
type FormData = z.infer<typeof schema>

export default function CadastrarPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { name: data.name },
      },
    })
    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }

    // Create customer profile
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase.from('customer_profiles').upsert({
        id: user.id,
        name: data.name,
        email: data.email,
      })
    }

    toast.success('Conta criada! Verifique seu e-mail para confirmar.')
    router.push('/entrar')
  }

  return (
    <div className="w-full max-w-sm">
      <h1 className="font-serif text-3xl font-light text-center mb-2">Criar Conta</h1>
      <p className="text-sm text-[var(--muted-foreground)] text-center mb-8">
        Acompanhe seus pedidos e acelere o checkout
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <input
            {...register('name')}
            type="text"
            placeholder="Nome completo"
            className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white"
          />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
        </div>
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
            placeholder="Senha (mínimo 6 caracteres)"
            className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white"
          />
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[var(--primary)] text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-60"
        >
          {loading ? 'Criando conta...' : 'Criar Conta'}
        </button>
      </form>

      <p className="text-sm text-center text-[var(--muted-foreground)] mt-6">
        Já tem conta?{' '}
        <Link href="/entrar" className="text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--primary)]">
          Entrar
        </Link>
      </p>
    </div>
  )
}
