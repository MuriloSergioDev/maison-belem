import { createClient } from '@/lib/supabase/server'
import type { Item, Category, ItemImage } from '@/types/database'
import { formatCurrency, getPrimaryImage } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AddToCartButton } from '@/components/store/add-to-cart-button'
import { ProductGallery } from '@/components/store/product-gallery'
import { ChevronRight } from 'lucide-react'

export const revalidate = 60

type ItemWithRelations = Item & { category: Category | null; images: ItemImage[] }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('items').select('name, description').eq('id', id).single()
  if (!data) return { title: 'Produto não encontrado' }
  return {
    title: data.name,
    description: data.description ?? undefined,
  }
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: raw } = await supabase
    .from('items')
    .select('*, category:categories(*), images:item_images(*)')
    .eq('id', id)
    .eq('status', 'in_stock')
    .eq('published', true)
    .single()

  if (!raw) notFound()

  const item = raw as unknown as ItemWithRelations
  const primaryImage = getPrimaryImage(item.images)

  // Related items from same category
  const { data: relatedRaw } = item.category_id
    ? await supabase
        .from('items')
        .select('*, category:categories(*), images:item_images(*)')
        .eq('status', 'in_stock')
        .eq('published', true)
        .eq('category_id', item.category_id)
        .neq('id', id)
        .limit(4)
    : { data: [] }

  const related = (relatedRaw ?? []) as unknown as ItemWithRelations[]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)] mb-8">
        <Link href="/" className="hover:text-[var(--foreground)]">Início</Link>
        <ChevronRight className="w-3 h-3" />
        <Link href="/catalogo" className="hover:text-[var(--foreground)]">Produtos</Link>
        {item.category && (
          <>
            <ChevronRight className="w-3 h-3" />
            <Link
              href={`/catalogo?categoria=${encodeURIComponent(item.category.name.toLowerCase())}`}
              className="hover:text-[var(--foreground)]"
            >
              {item.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3 h-3" />
        <span className="text-[var(--foreground)] line-clamp-1">{item.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery */}
        <ProductGallery images={item.images} name={item.name} />

        {/* Info */}
        <div className="flex flex-col">
          {item.category && (
            <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-2">
              {item.category.name}
            </p>
          )}
          <h1 className="font-serif text-3xl sm:text-4xl font-light leading-snug mb-4">{item.name}</h1>
          <p className="font-serif text-2xl text-[var(--foreground)] mb-6">{formatCurrency(item.estimated_price)}</p>

          <div className="border-t border-[var(--border)] pt-6 mb-6">
            {item.quantity > 0 && item.quantity <= 3 && (
              <p className="text-xs text-amber-600 mb-4 tracking-wide">
                Apenas {item.quantity} {item.quantity === 1 ? 'unidade disponível' : 'unidades disponíveis'}
              </p>
            )}
            <AddToCartButton item={item} variant="full" />
          </div>

          {item.description && (
            <div className="border-t border-[var(--border)] pt-6">
              <h3 className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-3">Sobre esta peça</h3>
              <p className="text-sm text-[var(--foreground)] leading-relaxed whitespace-pre-line">{item.description}</p>
            </div>
          )}

          {item.notes && (
            <div className="border-t border-[var(--border)] pt-6 mt-6">
              <h3 className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-3">Observações</h3>
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{item.notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-[var(--border)] mt-16 pt-12">
          <h2 className="font-serif text-2xl font-light mb-8">Você também pode gostar</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {related.map(r => (
              <div key={r.id} className="group">
                <Link href={`/catalogo/${r.id}`} className="block aspect-square overflow-hidden bg-[var(--muted)] mb-3 relative">
                  {getPrimaryImage(r.images) ? (
                    <Image
                      src={getPrimaryImage(r.images)!}
                      alt={r.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-[var(--muted-foreground)]">Sem imagem</div>
                  )}
                </Link>
                <Link href={`/catalogo/${r.id}`}>
                  <p className="font-serif text-sm leading-snug line-clamp-2 hover:text-[var(--primary)]">{r.name}</p>
                </Link>
                <p className="text-sm font-medium mt-1">{formatCurrency(r.estimated_price)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
