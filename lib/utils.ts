import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function getPrimaryImage(images?: { url: string; is_primary: boolean }[]): string | null {
  if (!images || images.length === 0) return null
  return (images.find(i => i.is_primary) ?? images[0]).url
}
