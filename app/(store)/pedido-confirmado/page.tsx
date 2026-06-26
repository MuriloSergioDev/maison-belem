import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

export const metadata = { title: 'Pedido Confirmado' }

export default async function PedidoConfirmadoPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; email?: string }>
}) {
  const { id, email } = await searchParams

  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <div className="flex justify-center mb-6">
        <CheckCircle className="w-16 h-16 text-[var(--primary)]" strokeWidth={1} />
      </div>
      <h1 className="font-serif text-4xl font-light mb-4">Pedido Recebido!</h1>
      <p className="text-[var(--muted-foreground)] text-sm leading-relaxed mb-2">
        Obrigado pelo seu interesse. Seu pedido foi registrado com sucesso.
      </p>
      {email && (
        <p className="text-[var(--muted-foreground)] text-sm mb-8">
          Em breve entraremos em contato pelo e-mail{' '}
          <span className="font-medium text-[var(--foreground)]">{email}</span> para combinar entrega e pagamento.
        </p>
      )}
      {id && (
        <p className="text-xs text-[var(--muted-foreground)] mb-8">
          Número do pedido: <span className="font-mono text-[var(--foreground)]">{id.slice(0, 8).toUpperCase()}</span>
        </p>
      )}

      <div className="bg-[var(--secondary)] p-6 text-left mb-8 text-sm text-[var(--muted-foreground)] space-y-2">
        <p className="font-medium text-[var(--foreground)] text-xs tracking-[0.2em] uppercase mb-3">O que acontece agora</p>
        <p>1. Nossa equipe analisará sua solicitação</p>
        <p>2. Entraremos em contato para confirmar disponibilidade e combinar entrega</p>
        <p>3. Após confirmação, enviaremos as instruções de pagamento</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/catalogo"
          className="bg-[var(--primary)] text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors"
        >
          Continuar Comprando
        </Link>
        <Link
          href="/conta"
          className="border border-[var(--border)] text-xs tracking-[0.2em] uppercase px-8 py-3 hover:border-[var(--foreground)] transition-colors"
        >
          Minha Conta
        </Link>
      </div>
    </div>
  )
}
