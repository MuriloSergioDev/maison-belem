'use client'

import { useCartStore } from '@/lib/cart-store'
import { formatCurrency } from '@/lib/utils'
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export function MiniCart() {
  const { items, isOpen, closeCart, removeItem, updateQty, total, itemCount } = useCartStore()
  // Once mounted (first open), keep in DOM so close animation can play
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    if (isOpen && !mounted) setMounted(true)
  }, [isOpen, mounted])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!mounted) return null

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl
          transition-transform duration-500
          [transition-timing-function:cubic-bezier(0.32,0.72,0,1)]
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
          <h2 className="font-serif text-lg font-medium tracking-wide">Carrinho de Compras</h2>
          <button
            type="button"
            onClick={closeCart}
            className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            aria-label="Fechar carrinho"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <ShoppingBag className="w-12 h-12 text-[var(--muted-foreground)]" strokeWidth={1} />
              <div>
                <p className="font-serif text-lg text-[var(--foreground)]">Seu carrinho está vazio</p>
                <p className="text-sm text-[var(--muted-foreground)] mt-1">Explore nosso catálogo de peças únicas</p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="text-sm underline text-[var(--primary)] underline-offset-4"
              >
                Continuar comprando
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map(item => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-20 h-20 rounded-sm overflow-hidden bg-[var(--muted)] shrink-0 relative">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ShoppingBag className="w-6 h-6 text-[var(--muted-foreground)]" strokeWidth={1} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-sm font-medium leading-snug line-clamp-2">{item.name}</p>
                    <p className="text-[var(--primary)] text-sm font-medium mt-1">{formatCurrency(item.price)}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 border border-[var(--border)]">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-sm">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors"
                          disabled={item.quantity >= item.maxQty}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-[var(--muted-foreground)] hover:text-[var(--destructive)] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[var(--border)] px-6 py-5 space-y-3">
            <p className="text-xs text-[var(--muted-foreground)]">
              {itemCount()} {itemCount() === 1 ? 'item' : 'itens'} — frete calculado no checkout
            </p>
            <div className="flex items-center justify-between text-sm font-medium">
              <span>Total</span>
              <span className="font-serif text-base">{formatCurrency(total())}</span>
            </div>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full bg-[var(--primary)] text-white text-center py-3 text-sm font-medium tracking-widest uppercase hover:bg-[var(--primary-dark)] transition-colors"
            >
              Finalizar — {formatCurrency(total())}
            </Link>
            <button
              type="button"
              onClick={closeCart}
              className="block w-full text-center text-xs text-[var(--muted-foreground)] underline underline-offset-4 hover:text-[var(--foreground)] transition-colors"
            >
              Continuar comprando
            </button>
          </div>
        )}
      </div>
    </>
  )
}
