'use client'

import Link from 'next/link'
import { useCartStore } from '@/lib/cart-store'
import { ShoppingBag, User, Search, Menu, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { MiniCart } from './mini-cart'
import { useRouter, usePathname } from 'next/navigation'

const navLinks = [
  { href: '/', label: 'Início' },
  { href: '/catalogo', label: 'Produtos' },
  { href: '/sobre', label: 'Sobre' },
]

export function Header() {
  const { openCart, itemCount } = useCartStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchMounted, setSearchMounted] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const count = itemCount()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeSearch() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function openSearch() {
    setSearchMounted(true)
    requestAnimationFrame(() => setSearchOpen(true))
  }

  function closeSearch() {
    setSearchOpen(false)
    setSearchQuery('')
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/catalogo?q=${encodeURIComponent(searchQuery.trim())}`)
      closeSearch()
    }
  }

  return (
    <>
      {/* Search overlay — always in DOM after first open */}
      {searchMounted && (
        <div
          className={`fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4
            transition-opacity duration-300 ease-out
            ${searchOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeSearch}
          />

          {/* Panel */}
          <div
            className={`relative w-full max-w-lg bg-[var(--background)] shadow-2xl p-7
              transition-all duration-400 ease-[cubic-bezier(0.32,0.72,0,1)]
              ${searchOpen ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-3 scale-[0.97]'}`}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--muted-foreground)] mb-0.5">Explorar acervo</p>
                <span className="font-serif text-xl font-light">Buscar peças</span>
              </div>
              <button
                type="button"
                onClick={closeSearch}
                className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
                aria-label="Fechar busca"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                autoFocus={searchOpen}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Nome da peça, categoria..."
                className="flex-1 border border-[var(--border)] px-4 py-3 text-sm bg-white focus:outline-none focus:border-[var(--primary)] transition-colors placeholder:text-[var(--muted-foreground)]"
              />
              <button
                type="submit"
                className="bg-[var(--primary)] text-white px-5 py-3 text-xs tracking-[0.15em] uppercase hover:bg-[var(--primary-dark)] transition-colors"
              >
                Buscar
              </button>
            </form>
            <p className="mt-3 text-[11px] text-[var(--muted-foreground)]">
              Pressione <kbd className="px-1.5 py-0.5 bg-[var(--muted)] text-[10px] rounded-sm font-mono">Esc</kbd> para fechar
            </p>
          </div>
        </div>
      )}

      {/* Thin sage green top bar */}
      <div className="h-1 bg-[var(--primary)] w-full" />

      <header className={`sticky top-0 z-30 border-b border-[var(--border)] transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--background)]/90 backdrop-blur-md shadow-sm'
          : 'bg-[var(--background)]'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          {/* Mobile: menu | logo (center) | icons */}
          <div className="flex items-center h-14 sm:h-16 gap-3">
            {/* Hamburger — mobile only */}
            <button
              type="button"
              className="sm:hidden shrink-0 text-[var(--foreground)] p-1 relative w-7 h-7 flex items-center justify-center"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              <Menu
                className={`w-5 h-5 absolute transition-all duration-300 ${
                  mobileOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'
                }`}
              />
              <X
                className={`w-5 h-5 absolute transition-all duration-300 ${
                  mobileOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'
                }`}
              />
            </button>

            {/* Logo — centered on mobile, left on desktop */}
            <Link href="/" className="flex-1 text-center sm:text-left sm:flex-none group">
              <span className="font-serif text-lg sm:text-2xl font-light tracking-[0.12em] sm:tracking-[0.15em] uppercase text-[var(--foreground)] leading-none transition-colors duration-300 group-hover:text-[var(--primary)]">
                Maison Belem
              </span>
              <span className="block text-[8px] sm:text-[9px] tracking-[0.3em] sm:tracking-[0.35em] uppercase text-[var(--primary)] text-center -mt-0.5 font-medium italic">
                Antiquités
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden sm:flex flex-1 items-center justify-center gap-8">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? 'page' : undefined}
                  className="nav-link text-xs tracking-[0.12em] uppercase text-[var(--foreground)] hover:text-[var(--primary)] transition-colors pb-0.5"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Icons */}
            <div className="shrink-0 flex items-center gap-3 sm:gap-4">
              <button type="button" onClick={openSearch} className="text-[var(--foreground)] hover:text-[var(--primary)] transition-colors">
                <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5" strokeWidth={1.5} />
              </button>
              <Link href="/conta" className="hidden sm:block text-[var(--foreground)] hover:text-[var(--primary)] transition-colors">
                <User className="w-4.5 h-4.5" strokeWidth={1.5} />
              </Link>
              <button
                onClick={openCart}
                className="relative text-[var(--foreground)] hover:text-[var(--primary)] transition-colors"
              >
                <ShoppingBag className="w-4 h-4 sm:w-4.5 sm:h-4.5" strokeWidth={1.5} />
                {count > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[var(--primary)] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile nav — always in DOM, height animated via grid trick */}
        <div
          className={`sm:hidden grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            mobileOpen
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="border-t border-[var(--border)] bg-[var(--background)] px-6 py-5">
              <nav className="flex flex-col gap-5">
                {navLinks.map((link, i) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={pathname === link.href ? 'page' : undefined}
                    className="nav-link text-xs tracking-[0.18em] uppercase text-[var(--foreground)] hover:text-[var(--primary)] transition-colors w-fit pb-0.5"
                    style={{ transitionDelay: mobileOpen ? `${i * 50}ms` : '0ms' }}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </header>

      <MiniCart />
    </>
  )
}
