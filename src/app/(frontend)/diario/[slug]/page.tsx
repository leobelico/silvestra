import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Img } from '@/components/Img'
import { RichText } from '@/components/RichText'
import { getEntrada } from '@/lib/data'
import { absUrl, fechaLarga } from '@/lib/format'
import type { Pieza } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await getEntrada((await params).slug)
  if (!d) return {}
  const img = typeof d.imagen === 'object' ? d.imagen : null
  return {
    title: d.titulo,
    description: d.extracto || undefined,
    alternates: { canonical: `/diario/${d.slug}` },
    openGraph: { type: 'article', images: img?.url ? [{ url: absUrl(img.sizes?.grande?.url || img.url)!, alt: img.alt }] : undefined },
  }
}

export default async function Entrada({ params }: Props) {
  const d = await getEntrada((await params).slug)
  if (!d) notFound()
  const pieza = typeof d.piezaRelacionada === 'object' && d.piezaRelacionada?._status === 'published' ? (d.piezaRelacionada as Pieza) : null
  return (
    <article className="g">
      <div className="artc">
        <p className="crumbs" style={{ padding: '0 0 20px' }}>
          <Link href="/diario">Diario</Link> / <Link href={`/diario?categoria=${encodeURIComponent(d.categoria)}`}>{d.categoria}</Link>
        </p>
        <h1 className="h1">{d.titulo}</h1>
        {d.extracto && <p className="lead" style={{ margin: '18px 0 0' }}>{d.extracto}</p>}
        <p className="note" style={{ margin: '14px 0 0' }}><time dateTime={d.fecha}>{fechaLarga(d.fecha)}</time></p>
        <Img media={d.imagen} alt={d.titulo} className="hero-i" sizes="(max-width: 800px) 100vw, 760px" priority />
        <RichText data={d.cuerpo} />
        {d.pieRelacionado && <p className="figc" style={{ marginTop: 0 }}>{d.pieRelacionado}</p>}
        <div style={{ marginTop: 36, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {pieza && <Link className="btn" href={`/piezas/${pieza.slug}`}>Ver la pieza: {pieza.nombre}</Link>}
          <Link className="btn ol" href="/diario">Volver al diario</Link>
        </div>
      </div>
    </article>
  )
}
