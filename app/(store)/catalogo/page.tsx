import { createClient } from '@/lib/supabase/server'
import type { Item, Category, ItemImage } from '@/types/database'
import { getPrimaryImage, formatCurrency } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import { AddToCartButton } from '@/components/store/add-to-cart-button'
import { SlidersHorizontal } from 'lucide-react'

export const metadata = { title: 'Catálogo' }
export const revalidate = 60

type ItemWithRelations = Item & { category: Category | null; images: ItemImage[] }

interface SearchParams {
  q?: string
  categoria?: string
  preco?: string
}

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const supabase = await createClient()
  const params = await searchParams

  const [{ data: rawItems }, { data: categories }] = await Promise.all([
    supabase
      .from('items')
      .select('*, category:categories(*), images:item_images(*)')
      .eq('status', 'in_stock')
      .eq('published', true)
      .order('created_at', { ascending: false }),
    supabase.from('categories').select('*').order('name'),
  ])

  let items = (rawItems ?? []) as unknown as ItemWithRelations[]

  // Client-side-like filters (applied on fetched data for simplicity with anon RLS)
  if (params.q) {
    const q = params.q.toLowerCase()
    items = items.filter(i => i.name.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q))
  }
  if (params.categoria) {
    const cat = params.categoria.toLowerCase()
    items = items.filter(i => i.category?.name.toLowerCase().includes(cat))
  }
  if (params.preco) {
    const [min, max] = params.preco.split('-').map(Number)
    if (!isNaN(min) && !isNaN(max)) {
      items = items.filter(i => i.estimated_price >= min && i.estimated_price <= max)
    } else if (params.preco === '5000+') {
      items = items.filter(i => i.estimated_price >= 5000)
    }
  }

  const activeCategory = params.categoria ?? null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-1">Acervo</p>
        <h1 className="font-serif text-4xl font-light">Produtos</h1>
        {params.q && (
          <p className="text-sm text-[var(--muted-foreground)] mt-2">
            Resultados para <span className="text-[var(--foreground)] font-medium">&ldquo;{params.q}&rdquo;</span>
            {' '}— {items.length} {items.length === 1 ? 'peça' : 'peças'}
          </p>
        )}
      </div>

      {/* Category filter tabs */}
      {categories && (
        <div className="border-b border-[var(--border)] mb-8 -mx-4 sm:-mx-8 px-4 sm:px-8">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0">
            <Link
              href="/catalogo"
              className={`shrink-0 px-5 py-3 text-xs tracking-[0.1em] uppercase border-b-2 transition-colors ${
                !activeCategory
                  ? 'border-[var(--foreground)] text-[var(--foreground)]'
                  : 'border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              Todos
            </Link>
            {categories.map((cat: Category) => (
              <Link
                key={cat.id}
                href={`/catalogo?categoria=${encodeURIComponent(cat.name.toLowerCase())}`}
                className={`shrink-0 px-5 py-3 text-xs tracking-[0.1em] uppercase border-b-2 transition-colors ${
                  activeCategory === cat.name.toLowerCase()
                    ? 'border-[var(--foreground)] text-[var(--foreground)]'
                    : 'border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Price filters */}
      <div className="flex items-center gap-3 mb-8 flex-wrap">
        <span className="text-xs text-[var(--muted-foreground)] flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" /> Faixa de Preço:
        </span>
        {[
          { label: 'Até R$ 500', value: '0-500' },
          { label: 'R$ 500 – R$ 2.000', value: '500-2000' },
          { label: 'R$ 2.000 – R$ 5.000', value: '2000-5000' },
          { label: 'Acima de R$ 5.000', value: '5000+' },
        ].map(opt => {
          const isActive = params.preco === opt.value
          const href = isActive
            ? `/catalogo${activeCategory ? `?categoria=${activeCategory}` : ''}`
            : `/catalogo?${activeCategory ? `categoria=${activeCategory}&` : ''}preco=${opt.value}`
          return (
            <Link
              key={opt.value}
              href={href}
              className={`text-xs px-3 py-1.5 border transition-colors ${
                isActive
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                  : 'border-[var(--border)] hover:border-[var(--foreground)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              {opt.label}
            </Link>
          )
        })}
      </div>

      {/* Count */}
      <p className="text-xs text-[var(--muted-foreground)] mb-6">
        {items.length} {items.length === 1 ? 'peça encontrada' : 'peças encontradas'}
      </p>

      {/* Grid */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
          <p className="font-serif text-2xl font-light text-[var(--foreground)]">Nenhuma peça encontrada</p>
          <p className="text-sm text-[var(--muted-foreground)]">Tente outros filtros ou{' '}
            <Link href="/catalogo" className="underline underline-offset-4">veja todo o acervo</Link>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {items.map(item => (
            <CatalogCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

function CatalogCard({ item }: { item: ItemWithRelations }) {
  const image = getPrimaryImage(item.images)
  return (
    <div className="group">
      <div className="relative aspect-square overflow-hidden bg-[var(--muted)] mb-3">
        {image ? (
          <Image src={image} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-[var(--muted-foreground)]">
            Sem imagem
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-3">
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
