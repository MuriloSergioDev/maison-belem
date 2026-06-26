'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Item, Category, ItemImage } from '@/types/database'
import { getPrimaryImage, formatCurrency } from '@/lib/utils'
import { AddToCartButton } from './add-to-cart-button'
import { ChevronRight } from 'lucide-react'

type ItemWithRelations = Item & { category: Category | null; images: ItemImage[] }

interface Props {
  items: ItemWithRelations[]
  categories: Category[]
}

export function FeaturedSection({ items, categories }: Props) {
  const [active, setActive] = useState<string | null>(null)

  const filtered = active
    ? items.filter(i => i.category?.id === active)
    : items

  const displayed = filtered.slice(0, 10)
  const activeCategoryName = categories.find(c => c.id === active)?.name

  function clearFilter() {
    setActive(null)
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-1">Destaques</p>
          <h2 className="font-serif text-3xl font-light">
            {activeCategoryName ?? 'Peças Selecionadas'}
          </h2>
        </div>
        <Link
          href={active ? `/catalogo?categoria=${encodeURIComponent(activeCategoryName?.toLowerCase() ?? '')}` : '/catalogo'}
          className="text-xs tracking-[0.1em] uppercase flex items-center gap-1 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
        >
          Ver tudo <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Category pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-6">
        <button
          type="button"
          onClick={clearFilter}
          className={`shrink-0 px-5 py-2 text-xs tracking-[0.1em] uppercase border transition-colors ${
            active === null
              ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
              : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--foreground)] hover:text-[var(--foreground)]'
          }`}
        >
          Todos
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActive(active === cat.id ? null : cat.id)}
            className={`shrink-0 px-5 py-2 text-xs tracking-[0.1em] uppercase border transition-colors ${
              active === cat.id
                ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid or empty states */}
      {items.length === 0 ? (
        // Sem itens no banco ainda
        <div className="py-16 text-center border border-dashed border-[var(--border)]">
          <p className="font-serif text-xl font-light text-[var(--muted-foreground)]">
            Nenhuma peça disponível no momento
          </p>
          <Link href="/catalogo" className="mt-4 inline-block text-xs underline underline-offset-4 text-[var(--primary)]">
            Ver catálogo completo
          </Link>
        </div>
      ) : displayed.length === 0 && active !== null ? (
        // Categoria selecionada sem itens
        <div className="py-16 text-center">
          <p className="font-serif text-xl font-light text-[var(--muted-foreground)]">
            Nenhuma peça em <span className="italic">{activeCategoryName}</span> no momento
          </p>
          <button
            type="button"
            onClick={clearFilter}
            className="mt-4 text-xs underline underline-offset-4 text-[var(--primary)] cursor-pointer hover:opacity-70 transition-opacity"
          >
            Ver todas as peças
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {displayed.map(item => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  )
}

function ProductCard({ item }: { item: ItemWithRelations }) {
  const image = getPrimaryImage(item.images)
  return (
    <div className="product-card group">
      <div className="product-card-image relative aspect-square bg-[var(--muted)] mb-3">
        {image ? (
          <Image
            src={image}
            alt={item.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-600"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-[var(--muted-foreground)] text-xs">
            Sem imagem
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-3 z-10">
          <AddToCartButton item={item} />
        </div>
      </div>
      <Link href={`/catalogo/${item.id}`}>
        <p className="font-serif text-sm font-medium leading-snug line-clamp-2 hover:text-[var(--primary)] transition-colors">
          {item.name}
        </p>
      </Link>
      {item.category && (
        <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5">{item.category.name}</p>
      )}
      <p className="text-sm font-medium text-[var(--foreground)] mt-1">{formatCurrency(item.estimated_price)}</p>
    </div>
  )
}
