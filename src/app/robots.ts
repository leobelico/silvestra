import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/format'

export const dynamic = 'force-dynamic'

/** Mientras INDEXAR no sea "si", Google no indexa el sitio (útil antes del lanzamiento). */
export default function robots(): MetadataRoute.Robots {
  if (process.env.INDEXAR !== 'si') return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/tienda/', '/vista-previa', '/pedido/'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
