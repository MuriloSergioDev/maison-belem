'use client'

import type { ItemImage } from '@/types/database'
import Image from 'next/image'
import { useState } from 'react'

interface Props {
  images: ItemImage[]
  name: string
}

export function ProductGallery({ images, name }: Props) {
  const [selected, setSelected] = useState(0)
  const sorted = [...images].sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0))

  if (sorted.length === 0) {
    return (
      <div className="aspect-square bg-[var(--muted)] flex items-center justify-center text-[var(--muted-foreground)] text-sm">
        Sem imagem disponível
      </div>
    )
  }

  return (
    <div>
      {/* Main image */}
      <div className="aspect-square relative overflow-hidden bg-[var(--muted)] mb-4">
        <Image
          src={sorted[selected].url}
          alt={name}
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Thumbnails */}
      {sorted.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {sorted.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setSelected(i)}
              className={`shrink-0 w-16 h-16 relative overflow-hidden border-2 transition-colors ${
                selected === i ? 'border-[var(--foreground)]' : 'border-transparent hover:border-[var(--border)]'
              }`}
            >
              <Image src={img.url} alt={`${name} ${i + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
