import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { formatCurrency } from '@/lib/utils'
import type { Order, OrderItem } from '@/types/database'
import Link from 'next/link'
import { SignOutButton } from '@/components/store/sign-out-button'

export const metadata = { title: 'Minha Conta' }

type OrderWithItems = Order & { order_items: (OrderItem & { item?: { name: string } })[] }

const statusLabel: Record<string, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
}
const statusColor: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default async function ContaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/entrar?redirect=/conta')
  }

  const { data: profile } = await supabase
    .from('customer_profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: rawOrders } = await supabase
    .from('orders')
    .select('*, order_items(*, item:items(name))')
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })

  const orders = (rawOrders ?? []) as unknown as OrderWithItems[]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-10">
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-1">Bem-vinda</p>
          <h1 className="font-serif text-3xl font-light">{profile?.name ?? user.email}</h1>
        </div>
        <SignOutButton />
      </div>

      {/* Profile info */}
      <section className="bg-[var(--secondary)] p-6 mb-10">
        <h2 className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-4">Dados da Conta</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-[var(--muted-foreground)] text-xs mb-1">Nome</p>
            <p className="font-medium">{profile?.name ?? '—'}</p>
          </div>
          <div>
            <p className="text-[var(--muted-foreground)] text-xs mb-1">E-mail</p>
            <p className="font-medium">{user.email}</p>
          </div>
          {profile?.phone && (
            <div>
              <p className="text-[var(--muted-foreground)] text-xs mb-1">Telefone</p>
              <p className="font-medium">{profile.phone}</p>
            </div>
          )}
        </div>
      </section>

      {/* Orders */}
      <section id="pedidos">
        <h2 className="font-serif text-2xl font-light mb-6">Meus Pedidos</h2>
        {orders.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-[var(--border)]">
            <p className="text-[var(--muted-foreground)] text-sm mb-4">Você ainda não fez nenhum pedido</p>
            <Link
              href="/catalogo"
              className="text-xs tracking-[0.1em] uppercase underline underline-offset-4 hover:text-[var(--primary)]"
            >
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="border border-[var(--border)] p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-mono text-xs text-[var(--muted-foreground)] mb-1">
                      Pedido #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {new Date(order.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit', month: 'long', year: 'numeric'
                      })}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor[order.status] ?? 'bg-gray-100 text-gray-700'}`}>
                    {statusLabel[order.status] ?? order.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-sm mb-4">
                  {order.order_items.map(oi => (
                    <div key={oi.id} className="flex justify-between text-[var(--muted-foreground)]">
                      <span>{oi.item_name} {oi.quantity > 1 && `× ${oi.quantity}`}</span>
                      <span>{formatCurrency(oi.item_price * oi.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[var(--border)] pt-3 flex justify-between text-sm font-medium">
                  <span>Total</span>
                  <span>{formatCurrency(order.total_amount)}</span>
                </div>

                {order.notes && (
                  <p className="text-xs text-[var(--muted-foreground)] mt-3 italic">Observação: {order.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
