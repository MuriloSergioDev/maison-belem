import { createClient } from '@/lib/supabase/server'
import type { Item, Category, ItemImage } from '@/types/database'
import { getPrimaryImage, formatCurrency } from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import { AddToCartButton } from '@/components/store/add-to-cart-button'
import { FeaturedSection } from '@/components/store/featured-section'
import { Reveal } from '@/components/ui/reveal'
import { ChevronRight } from 'lucide-react'

export const revalidate = 60

type ItemWithRelations = Item & { category: Category | null; images: ItemImage[] }

export default async function HomePage() {
  const supabase = await createClient()

  const [{ data: rawItems }, { data: categories }] = await Promise.all([
    supabase
      .from('items')
      .select('*, category:categories(*), images:item_images(*)')
      .eq('status', 'in_stock')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(20),
    supabase.from('categories').select('*').order('name'),
  ])

  const items = (rawItems ?? []) as unknown as ItemWithRelations[]
  const heroItem = items[0]
  const bannerItem = items[2]
  const recent = items.slice(4, 8)

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[420px] max-h-[680px] bg-[#2c2520] overflow-hidden">
        {heroItem?.images?.[0] && (
          <Image
            src={getPrimaryImage(heroItem.images) ?? heroItem.images[0].url}
            alt={heroItem.name}
            fill
            className="object-cover opacity-60 scale-105 animate-fade-in"
            style={{ animationDuration: '1.6s', animationTimingFunction: 'cubic-bezier(0.16,1,0.3,1)' }}
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-end">
          <div className="text-right px-10 sm:px-20 max-w-xl">
            {/* staggered text entrance */}
            <p
              className="opacity-0 animate-fade-up text-[10px] tracking-[0.35em] uppercase text-white/50 mb-5"
              style={{ animationDelay: '0.2s' }}
            >
              Curadoria de Antiguidades
            </p>
            <h1
              className="opacity-0 animate-fade-up font-serif text-4xl sm:text-5xl lg:text-6xl text-white font-light italic leading-tight mb-4"
              style={{ animationDelay: '0.45s' }}
            >
              Delicadeza que<br />Atravessa o Tempo
            </h1>
            <p
              className="opacity-0 animate-fade-up text-white/75 text-sm sm:text-base leading-relaxed max-w-md ml-auto mb-8"
              style={{ animationDelay: '0.7s' }}
            >
              Peças raras com história, arte e acabamento refinado — para quem valoriza elegância atemporal.
            </p>
            <Link
              href="/catalogo"
              className="opacity-0 animate-fade-up inline-block border border-white/70 text-white text-xs tracking-[0.25em] uppercase px-8 py-3 hover:bg-white hover:text-[var(--foreground)] transition-all duration-300 hover:border-white"
              style={{ animationDelay: '0.95s' }}
            >
              Veja Mais
            </Link>
          </div>
        </div>
        {/* Bottom fade to page background */}
        <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-[var(--background)] to-transparent" />
      </section>

      {/* Featured section — client component with interactive category filter */}
      <FeaturedSection items={items} categories={categories ?? []} />

      {/* Second hero banner */}
      {bannerItem && (
        <Reveal>
          <section className="relative h-64 sm:h-80 bg-[#2c2520] overflow-hidden">
            {bannerItem.images?.[0] && (
              <Image
                src={getPrimaryImage(bannerItem.images) ?? bannerItem.images[0].url}
                alt={bannerItem.name}
                fill
                className="object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/30 to-black/50" />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
              <div className="w-10 h-px bg-white/40 mb-6" />
              <h2 className="font-serif text-3xl sm:text-4xl text-white font-light italic mb-3">
                Elegância à Mesa em Cada Detalhe
              </h2>
              <p className="text-white/70 text-sm max-w-lg mb-6 font-light">
                Peças que transformam o servir em experiência, com designs que valorizam a composição e destacam cada criação.
              </p>
              <Link
                href="/catalogo"
                className="border border-white/60 text-white text-xs tracking-[0.2em] uppercase px-8 py-2.5 hover:bg-white hover:text-[var(--foreground)] transition-all duration-300 hover:border-white"
              >
                Ver Mais
              </Link>
            </div>
          </section>
        </Reveal>
      )}

      {/* Recent arrivals */}
      {recent.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
          <Reveal>
            <div className="flex items-center justify-between mb-10">
              <div>
                <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-1">Chegadas Recentes</p>
                <h2 className="font-serif text-3xl font-light">Novas Peças</h2>
                <div className="mt-3 w-10 h-px bg-[var(--primary)]" />
              </div>
              <Link href="/catalogo" className="text-xs tracking-[0.1em] uppercase flex items-center gap-1 text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors">
                Ver tudo <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {recent.map((item, i) => (
              <Reveal key={item.id} delay={i * 80}>
                <RecentCard item={item} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Categories grid */}
      {categories && categories.length >= 2 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8 py-16 border-t border-[var(--border)]">
          <Reveal>
            <div className="mb-10">
              <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-1">Explorar por</p>
              <h2 className="font-serif text-3xl font-light">Categorias</h2>
              <div className="mt-3 w-10 h-px bg-[var(--primary)]" />
            </div>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((cat: Category, i) => (
              <Reveal key={cat.id} delay={i * 60}>
                <Link
                  href={`/catalogo?categoria=${encodeURIComponent(cat.name.toLowerCase())}`}
                  className="group relative aspect-square overflow-hidden bg-[var(--muted)] block"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-10 transition-opacity duration-400 group-hover:opacity-90" />
                  <div className="absolute inset-0 flex items-end p-5 z-20">
                    <div>
                      <div className="w-4 h-px bg-white/60 mb-2 transition-all duration-300 group-hover:w-8" />
                      <p className="text-xs tracking-[0.2em] uppercase text-white font-medium">
                        {cat.name}
                      </p>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function RecentCard({ item }: { item: ItemWithRelations }) {
  const image = getPrimaryImage(item.images)
  return (
    <div className="product-card group">
      <div className="product-card-image relative aspect-square bg-[var(--muted)] mb-3">
        {image ? (
          <Image src={image} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform duration-600" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-[var(--muted-foreground)] text-xs">Sem imagem</div>
        )}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-3 z-10">
          <AddToCartButton item={item} />
        </div>
      </div>
      <Link href={`/catalogo/${item.id}`}>
        <p className="font-serif text-sm font-medium leading-snug line-clamp-2 hover:text-[var(--primary)] transition-colors">{item.name}</p>
      </Link>
      {item.category && (
        <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5">{item.category.name}</p>
      )}
      <p className="text-sm font-medium text-[var(--foreground)] mt-1">{formatCurrency(item.estimated_price)}</p>
    </div>
  )
}
