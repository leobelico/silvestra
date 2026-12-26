import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RichText } from '@/components/RichText'
import { getPagina } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPagina((await params).slug)
  return p ? { title: p.titulo, alternates: { canonical: `/ayuda/${p.slug}` } } : {}
}

export default async function Ayuda({ params }: Props) {
  const p = await getPagina((await params).slug)
  if (!p) notFound()
  return (
    <article className="g">
      <div className="legal-pg">
        <h1 className="h1" style={{ marginBottom: 28 }}>{p.titulo}</h1>
        <RichText data={p.contenido} />
      </div>
    </article>
  )
}
