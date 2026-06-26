'use client'

import { useCartStore } from '@/lib/cart-store'
import { formatCurrency } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, Trash2, ShoppingBag, ChevronRight } from 'lucide-react'

export default function CarrinhoPage() {
  const { items, removeItem, updateQty, total, clearCart } = useCartStore()

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <ShoppingBag className="w-16 h-16 text-[var(--muted-foreground)] mx-auto mb-6" strokeWidth={1} />
        <h1 className="font-serif text-3xl font-light mb-3">Seu carrinho está vazio</h1>
        <p className="text-[var(--muted-foreground)] text-sm mb-8">
          Explore nosso acervo de peças únicas e encontre algo especial.
        </p>
        <Link
          href="/catalogo"
          className="inline-block bg-[var(--primary)] text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors"
        >
          Explorar Catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)] mb-8">
        <Link href="/" className="hover:text-[var(--foreground)]">Início</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-[var(--foreground)]">Carrinho</span>
      </nav>

      <h1 className="font-serif text-4xl font-light mb-10">Carrinho de Compras</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Items list */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="hidden sm:grid grid-cols-[1fr_auto_auto_auto] gap-4 pb-3 border-b border-[var(--border)] text-[10px] tracking-[0.2em] uppercase text-[var(--muted-foreground)]">
            <span>Produto</span>
            <span className="text-right w-24">Preço</span>
            <span className="text-center w-24">Qtd.</span>
            <span className="text-right w-24">Total</span>
          </div>

          {items.map(item => (
            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto_auto] gap-4 pb-6 border-b border-[var(--border)] items-center">
              {/* Product */}
              <div className="flex gap-4 items-start">
                <div className="w-20 h-20 relative overflow-hidden bg-[var(--muted)] shrink-0">
                  {item.image ? (
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-[var(--muted-foreground)]">
                      <ShoppingBag className="w-6 h-6" strokeWidth={1} />
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-serif text-base leading-snug">{item.name}</p>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-[10px] tracking-wide text-[var(--muted-foreground)] hover:text-[var(--destructive)] flex items-center gap-1 mt-2"
                  >
                    <Trash2 className="w-3 h-3" /> Remover
                  </button>
                </div>
              </div>

              {/* Price */}
              <div className="text-sm font-medium w-24 text-right">{formatCurrency(item.price)}</div>

              {/* Qty */}
              <div className="flex items-center gap-2 border border-[var(--border)] w-fit mx-auto sm:mx-0">
                <button
                  onClick={() => updateQty(item.id, item.quantity - 1)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-[var(--muted)] text-[var(--muted-foreground)]"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-6 text-center text-sm">{item.quantity}</span>
                <button
                  onClick={() => updateQty(item.id, item.quantity + 1)}
                  disabled={item.quantity >= item.maxQty}
                  className="w-8 h-8 flex items-center justify-center hover:bg-[var(--muted)] text-[var(--muted-foreground)] disabled:opacity-30"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {/* Total */}
              <div className="text-sm font-medium w-24 text-right">
                {formatCurrency(item.price * item.quantity)}
              </div>
            </div>
          ))}

          <button
            onClick={clearCart}
            className="text-xs text-[var(--muted-foreground)] hover:text-[var(--destructive)] underline underline-offset-4"
          >
            Limpar carrinho
          </button>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-[var(--secondary)] p-6 sticky top-24">
            <h2 className="font-serif text-lg font-medium mb-5">Resumo do Pedido</h2>
            <div className="space-y-3 text-sm mb-5">
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Subtotal</span>
                <span>{formatCurrency(total())}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Frete</span>
                <span className="text-[var(--muted-foreground)] text-xs">Calculado no checkout</span>
              </div>
              <div className="border-t border-[var(--border)] pt-3 flex justify-between font-medium">
                <span>Total</span>
                <span className="font-serif text-base">{formatCurrency(total())}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="block w-full bg-[var(--primary)] text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors mb-3"
            >
              Finalizar Compra
            </Link>
            <Link
              href="/catalogo"
              className="block w-full text-center text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] underline underline-offset-4"
            >
              Continuar comprando
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
