'use client'

import { useCartStore } from '@/lib/cart-store'
import { getPrimaryImage } from '@/lib/utils'
import type { Item, ItemImage } from '@/types/database'
import { ShoppingBag } from 'lucide-react'
import { toast } from 'sonner'

interface Props {
  item: Item & { images?: ItemImage[] }
  variant?: 'overlay' | 'full'
}

export function AddToCartButton({ item, variant = 'overlay' }: Props) {
  const addItem = useCartStore(s => s.addItem)

  function handleAdd() {
    addItem({
      id: item.id,
      name: item.name,
      price: item.estimated_price,
      image: getPrimaryImage(item.images),
      maxQty: item.quantity,
    })
    toast.success(`${item.name} adicionado ao carrinho`)
  }

  if (variant === 'full') {
    return (
      <button
        onClick={handleAdd}
        disabled={item.quantity === 0}
        className="w-full flex items-center justify-center gap-2 bg-[var(--primary)] text-white py-3.5 text-xs tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-40"
      >
        <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
        {item.quantity === 0 ? 'Esgotado' : 'Adicionar ao Carrinho'}
      </button>
    )
  }

  return (
    <button
      onClick={handleAdd}
      className="w-full bg-[var(--primary)] text-white py-2 text-[10px] tracking-[0.2em] uppercase hover:bg-[var(--primary-dark)] transition-colors"
    >
      Adicionar ao Carrinho
    </button>
  )
}
