import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col">
      <header className="flex items-center justify-center py-8 border-b border-[var(--border)]">
        <Link href="/">
          <span className="font-serif text-2xl tracking-[0.15em] uppercase">Maison Belem</span>
          <span className="block text-[9px] tracking-[0.3em] uppercase text-[var(--muted-foreground)] text-center">Antiquités</span>
        </Link>
      </header>
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        {children}
      </div>
    </div>
  )
}
