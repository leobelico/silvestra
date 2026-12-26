import type { Metadata, Viewport } from 'next'
import { Montserrat, Newsreader } from 'next/font/google'
import { draftMode } from 'next/headers'
import React from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Logo } from '@/components/Logo'
import { getAjustes } from '@/lib/data'
import { absUrl, siteUrl } from '@/lib/format'
import './base.css'
import './extra.css'

const serif = Newsreader({ subsets: ['latin'], style: ['normal', 'italic'], weight: ['300', '400', '500'], variable: '--f-serif', display: 'swap' })
const sans = Montserrat({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-sans', display: 'swap' })

export const dynamic = 'force-dynamic'

export const viewport: Viewport = { themeColor: '#392633', width: 'device-width', initialScale: 1, viewportFit: 'cover' }

export async function generateMetadata(): Promise<Metadata> {
  const a = await getAjustes()
  const img = typeof a.seo?.imagen === 'object' ? a.seo?.imagen : null
  const indexar = process.env.INDEXAR === 'si'
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: 'Silvestra Joyería · Joyería de autor en plata 950', template: '%s · Silvestra Joyería' },
    description: a.seo?.descripcion || undefined,
    openGraph: {
      type: 'website',
      locale: 'es_MX',
      siteName: 'Silvestra Joyería',
      images: img?.url ? [{ url: absUrl(img.sizes?.grande?.url || img.url)!, alt: img.alt }] : undefined,
    },
    robots: indexar ? { index: true, follow: true } : { index: false, follow: false },
    icons: { icon: '/favicon.svg' },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled: borrador } = await draftMode()
  const a = await getAjustes()
  const org = {
    '@context': 'https://schema.org',
    '@type': 'JewelryStore',
    name: 'Silvestra Joyería',
    url: siteUrl(),
    email: a.contacto?.email || undefined,
    telephone: a.contacto?.whatsapp ? `+${a.contacto.whatsapp}` : undefined,
    address: { '@type': 'PostalAddress', addressLocality: 'Querétaro', addressCountry: 'MX' },
    sameAs: a.contacto?.instagram ? [`https://instagram.com/${a.contacto.instagram}`] : undefined,
  }
  return (
    <html lang="es-MX" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a className="skip" href="#main">Saltar al contenido</a>
        {borrador && (
          <div className="preview-bar" role="status">
            Estás viendo borradores sin publicar. <a href="/vista-previa/salir">Salir de la vista previa</a>
          </div>
        )}
        <Header logo={<Logo />} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  )
}
