import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-[var(--primary)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
          {/* Menu */}
          <div>
            <p className="text-[10px] tracking-[0.25em] uppercase text-white/50 mb-4">Menu Principal</p>
            <ul className="space-y-2.5">
              {[
                { href: '/', label: 'Início' },
                { href: '/catalogo', label: 'Produtos' },
                { href: '/catalogo?categoria=porcelanas', label: 'Porcelanas e Faiançaes' },
                { href: '/catalogo?categoria=joias', label: 'Joias e Bijuterias' },
                { href: '/catalogo?categoria=moveis', label: 'Móveis Antigos' },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/80 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ajuda */}
          <div>
            <p className="text-[10px] tracking-[0.25em] uppercase text-white/50 mb-4">Ajuda e Suporte</p>
            <ul className="space-y-2.5">
              {[
                { href: '/conta', label: 'Minha Conta' },
                { href: '/conta#pedidos', label: 'Meus Pedidos' },
                { href: '/entrar', label: 'Fazer Login' },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/80 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brand */}
          <div>
            <p className="text-[10px] tracking-[0.25em] uppercase text-white/50 mb-4">Maison Belem Antiquités</p>
            <p className="font-serif text-3xl font-light tracking-widest uppercase text-white mb-3">
              Maison Belem
            </p>
            <p className="text-sm text-white/70 leading-relaxed">
              Somos apaixonados por peças com história. Cada objeto que curamos carrega memórias, arte e a beleza que atravessa o tempo.
            </p>
            <p className="text-sm text-white/70 mt-2">
              Toda forma de elegância atemporal é bem-vinda aqui.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/20 py-4 px-4 sm:px-8">
        <p className="text-xs text-white/50 text-center tracking-wide">
          © Maison Belem Antiquités {new Date().getFullYear()} — Todos os direitos reservados
        </p>
      </div>
    </footer>
  )
}
