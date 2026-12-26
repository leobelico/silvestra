import type { Media, Pieza } from '@/payload-types'

const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })

/** Siempre dice MXN. */
export const precio = (n?: number | null) => (typeof n === 'number' && n > 0 ? `${mxn.format(n).replace(/\s?MXN/, '')} MXN` : 'Precio por confirmar')

export const precioPieza = (p: Pick<Pieza, 'estado' | 'precio'>) => (p.estado === 'vendida' ? 'Vendida' : precio(p.precio))

export const ESTADO_TXT: Record<string, string> = {
  unica: 'Pieza única, disponible',
  disponible: 'Disponible',
  encargo: 'Disponible por encargo',
  vendida: 'Vendida, en archivo',
}

export const fechaLarga = (d: string) => new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d))

export const asMedia = (m: unknown): Media | null => (m && typeof m === 'object' && 'url' in (m as object) ? (m as Media) : null)

export const fotos = (p: Pick<Pieza, 'fotos'>): Media[] => ((p.fotos || []) as unknown[]).map(asMedia).filter(Boolean) as Media[]

export const nombreCategoria = (p: Pick<Pieza, 'categoria'>) => (typeof p.categoria === 'object' && p.categoria ? p.categoria.nombre : '')
export const slugCategoria = (p: Pick<Pieza, 'categoria'>) => (typeof p.categoria === 'object' && p.categoria ? p.categoria.slug || '' : '')

export const waLink = (numero: string | null | undefined, texto: string) =>
  `https://wa.me/${(numero || '').replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`

/** Datos de imagen listos para un componente de cliente. */
export const imgProps = (m?: Media | null, alt?: string) => {
  if (!m?.url) return null
  const s = m.sizes || {}
  const set = [s.mini, s.tarjeta, s.grande].filter((x) => x?.url && x?.width).map((x) => `${x!.url} ${x!.width}w`)
  return {
    src: s.tarjeta?.url || m.url,
    srcSet: set.length ? set.join(', ') : undefined,
    thumb: s.mini?.url || m.url,
    alt: alt ?? m.alt ?? '',
  }
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export const absUrl = (u?: string | null) => (!u ? undefined : u.startsWith('http') ? u : `${siteUrl()}${u}`)
