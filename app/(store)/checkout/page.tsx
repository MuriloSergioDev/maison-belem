'use client'

import { useCartStore } from '@/lib/cart-store'
import { formatCurrency } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { ShoppingBag, ChevronRight } from 'lucide-react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

const schema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  email: z.string().email('E-mail inválido'),
  phone: z.string().optional(),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function CheckoutPage() {
  const { items, total, clearCart } = useCartStore()
  const router = useRouter()
  const [user, setUser] = useState<{ email: string; name?: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        const { data: profile } = await supabase
          .from('customer_profiles')
          .select('*')
          .eq('id', data.user.id)
          .single()
        const name = profile?.name ?? data.user.user_metadata?.name ?? ''
        setUser({ email: data.user.email ?? '', name })
        setValue('email', data.user.email ?? '')
        setValue('name', name)
        if (profile?.phone) setValue('phone', profile.phone)
      }
    })
  }, [])

  async function onSubmit(form: FormData) {
    if (items.length === 0) return
    setLoading(true)
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser()

      const orderPayload = {
        customer_id: authUser?.id ?? null,
        customer_name: form.name,
        customer_email: form.email,
        customer_phone: form.phone ?? null,
        notes: form.notes ?? null,
        total_amount: total(),
        status: 'pending' as const,
      }

      const { data: order, error } = await supabase
        .from('orders')
        .insert(orderPayload)
        .select()
        .single()

      if (error || !order) throw new Error(error?.message ?? 'Erro ao criar pedido')

      const orderItems = items.map(i => ({
        order_id: order.id,
        item_id: i.id,
        item_name: i.name,
        item_price: i.price,
        quantity: i.quantity,
      }))

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
      if (itemsError) throw new Error(itemsError.message)

      clearCart()
      router.push(`/pedido-confirmado?id=${order.id}&email=${encodeURIComponent(form.email)}`)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erro ao finalizar pedido')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <p className="font-serif text-2xl font-light mb-4">Carrinho vazio</p>
        <Link href="/catalogo" className="underline text-sm underline-offset-4">Explorar catálogo</Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)] mb-8">
        <Link href="/carrinho" className="hover:text-[var(--foreground)]">Carrinho</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-[var(--foreground)] font-medium">Informações</span>
        <ChevronRight className="w-3 h-3" />
        <span className="text-[var(--muted-foreground)]">Confirmação</span>
      </nav>

      {/* Logo */}
      <div className="text-center mb-10">
        <span className="font-serif text-2xl tracking-[0.15em] uppercase">Maison Belem</span>
        <span className="block text-[9px] tracking-[0.3em] uppercase text-[var(--muted-foreground)]">Antiquités</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left — form */}
        <div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Contact */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-medium text-sm tracking-wide">Contato</h2>
                {!user && (
                  <Link href="/entrar" className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] underline underline-offset-4">
                    Fazer login
                  </Link>
                )}
              </div>
              {user && (
                <p className="text-xs text-[var(--muted-foreground)] mb-4 p-3 bg-[var(--secondary)] rounded-sm">
                  Logado como <span className="font-medium text-[var(--foreground)]">{user.email}</span>
                </p>
              )}
              <div className="space-y-3">
                <div>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="E-mail para contato"
                    className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white"
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <input
                    {...register('phone')}
                    type="tel"
                    placeholder="Telefone (opcional)"
                    className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Personal info */}
            <div>
              <h2 className="font-medium text-sm tracking-wide mb-4">Dados Pessoais</h2>
              <div>
                <input
                  {...register('name')}
                  type="text"
                  placeholder="Nome completo"
                  className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white"
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
              </div>
            </div>

            {/* Notes */}
            <div>
              <h2 className="font-medium text-sm tracking-wide mb-4">Observações</h2>
              <textarea
                {...register('notes')}
                rows={3}
                placeholder="Mensagem ou observação sobre o pedido (opcional)"
                className="w-full border border-[var(--border)] px-4 py-3 text-sm focus:outline-none focus:border-[var(--primary)] bg-white resize-none"
              />
            </div>

            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed p-4 bg-[var(--secondary)]">
              Após a confirmação do pedido, entraremos em contato pelo e-mail informado para combinar a entrega, retirada e forma de pagamento.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--primary)] text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-60"
            >
              {loading ? 'Processando...' : 'Confirmar Pedido'}
            </button>
          </form>
        </div>

        {/* Right — order summary */}
        <div className="lg:border-l lg:border-[var(--border)] lg:pl-12">
          <div className="sticky top-24">
            <h2 className="font-medium text-sm tracking-wide mb-6">Resumo</h2>
            <div className="space-y-4 mb-6">
              {items.map(item => (
                <div key={item.id} className="flex gap-4 items-center">
                  <div className="relative w-14 h-14 bg-[var(--muted)] shrink-0 overflow-hidden">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ShoppingBag className="w-4 h-4 text-[var(--muted-foreground)]" strokeWidth={1} />
                      </div>
                    )}
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[var(--muted-foreground)] text-white text-[9px] rounded-full flex items-center justify-center">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-sm line-clamp-1">{item.name}</p>
                  </div>
                  <p className="text-sm font-medium shrink-0">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-[var(--border)] pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[var(--muted-foreground)]">
                <span>Subtotal</span>
                <span>{formatCurrency(total())}</span>
              </div>
              <div className="flex justify-between text-[var(--muted-foreground)]">
                <span>Frete</span>
                <span>A combinar</span>
              </div>
              <div className="flex justify-between font-medium pt-2 border-t border-[var(--border)]">
                <span>Total</span>
                <span className="font-serif text-base">BRL {formatCurrency(total())}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
