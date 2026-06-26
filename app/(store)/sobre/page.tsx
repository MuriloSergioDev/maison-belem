import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Sobre' }

export default function SobrePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-[var(--secondary)] py-20 px-4 sm:px-8 text-center">
        <p className="text-[10px] tracking-[0.35em] uppercase text-[var(--primary)] mb-4">Nossa História</p>
        <h1 className="font-serif text-5xl sm:text-6xl font-light text-[var(--foreground)] leading-tight mb-6">
          Maison Belem<br />
          <span className="italic">Antiquités</span>
        </h1>
        <p className="text-[var(--muted-foreground)] text-base max-w-xl mx-auto leading-relaxed">
          Um espaço dedicado a peças que atravessaram o tempo e chegaram até você carregando beleza, memória e história.
        </p>
      </section>

      {/* Manifesto */}
      <section className="max-w-3xl mx-auto px-4 sm:px-8 py-20">
        <div className="grid grid-cols-1 sm:grid-cols-[1px_1fr] gap-8 sm:gap-16">
          <div className="hidden sm:block bg-[var(--primary)] opacity-40" />
          <div className="space-y-8">
            <div>
              <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--primary)] mb-4">O que nos move</p>
              <p className="font-serif text-2xl font-light text-[var(--foreground)] leading-relaxed">
                &ldquo;Cada objeto antigo é um fragmento de tempo preservado. Quando você o toca, toca também a mão de quem o fez, de quem o amou antes de você.&rdquo;
              </p>
            </div>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              A Maison Belem Antiquités nasceu da paixão por garimpar peças que outras pessoas esqueceram — e que merecem ser lembradas. Percorremos leilões, feiras, coleções particulares e acervos familiares em busca de objetos que carregam algo que o novo não consegue imitar: a pátina do tempo.
            </p>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              Selecionamos cada peça com cuidado. Porcelanas alemãs com dourado à mão, joias de época com pedras raras, móveis com marcas de gerações, relíquias que contam histórias sem precisar de palavras. Não vendemos apenas objetos — curadoriamos experiências de descoberta.
            </p>
          </div>
        </div>
      </section>

      {/* Divisor com ornamento */}
      <div className="flex items-center gap-6 max-w-3xl mx-auto px-4 sm:px-8">
        <div className="flex-1 h-px bg-[var(--border)]" />
        <span className="font-serif text-2xl text-[var(--primary)] font-light">✦</span>
        <div className="flex-1 h-px bg-[var(--border)]" />
      </div>

      {/* Valores */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 py-20">
        <p className="text-[10px] tracking-[0.25em] uppercase text-[var(--primary)] text-center mb-12">Como trabalhamos</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
          {[
            {
              titulo: 'Curadoria',
              texto: 'Cada peça que entra no nosso acervo passa por uma seleção cuidadosa. Avaliamos autenticidade, estado de conservação e o valor histórico que carrega.',
            },
            {
              titulo: 'Transparência',
              texto: 'Descrevemos cada objeto com honestidade — marcas do tempo fazem parte da história da peça. Acreditamos que imperfeições são detalhes que conferem autenticidade.',
            },
            {
              titulo: 'Cuidado',
              texto: 'Do embrulho à entrega, tratamos cada peça como o que ela é: insubstituível. Garantimos que chegue até você nas melhores condições possíveis.',
            },
          ].map(v => (
            <div key={v.titulo}>
              <div className="w-8 h-0.5 bg-[var(--primary)] mb-5" />
              <h3 className="font-serif text-xl font-light mb-3">{v.titulo}</h3>
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{v.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[var(--primary)] py-20 px-4 text-center">
        <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-4">Acervo</p>
        <h2 className="font-serif text-4xl font-light text-white italic mb-6">
          Explore nossas peças
        </h2>
        <p className="text-white/75 text-sm max-w-md mx-auto mb-10 leading-relaxed">
          Cada visita ao catálogo é uma descoberta. Pode ser que a peça que você nunca soube que queria esteja esperando por você.
        </p>
        <Link
          href="/catalogo"
          className="inline-block border border-white text-white text-xs tracking-[0.25em] uppercase px-10 py-3.5 hover:bg-white hover:text-[var(--primary)] transition-colors"
        >
          Ver Catálogo
        </Link>
      </section>
    </div>
  )
}
