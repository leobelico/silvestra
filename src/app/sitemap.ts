import type { MetadataRoute } from 'next'
import { payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/format'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const payload = await payloadClient()
  const pub = { _status: { equals: 'published' } } as const
  const [piezas, diario, paginas] = await Promise.all([
    payload.find({ collection: 'piezas', where: pub, limit: 1000, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'diario', where: { and: [pub, { formato: { not_equals: 'nota' } }] }, limit: 1000, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'paginas', limit: 100, depth: 0, select: { slug: true, updatedAt: true } }),
  ])
  return [
    ...['', '/colecciones', '/piezas-unicas', '/archivo', '/diario', '/sobre-silvestra'].map((p) => ({ url: `${base}${p}` })),
    ...piezas.docs.map((d) => ({ url: `${base}/piezas/${d.slug}`, lastModified: d.updatedAt })),
    ...diario.docs.map((d) => ({ url: `${base}/diario/${d.slug}`, lastModified: d.updatedAt })),
    ...paginas.docs.map((d) => ({ url: `${base}/ayuda/${d.slug}`, lastModified: d.updatedAt })),
  ]
}
