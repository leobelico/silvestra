import type { Metadata } from 'next'
import Link from 'next/link'
import { Img } from '@/components/Img'
import { PostCard } from '@/components/Posts'
import { CATEGORIAS_DIARIO } from '@/collections/Diario'
import { getAjustes, getEntradas } from '@/lib/data'

export const metadata: Metadata = { title: 'Diario', alternates: { canonical: '/diario' } }

export default async function DiarioPage({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams
  const valida = categoria && CATEGORIAS_DIARIO.includes(categoria) ? categoria : undefined
  const [a, list] = await Promise.all([getAjustes(), getEntradas({ categoria: valida })])
  const f = list.find((d) => d.formato !== 'nota')
  const rest = list.filter((d) => d !== f)

  return (
    <section className="g cat-h">
      <div className="w">
        <h1 className="h1">Diario</h1>
        {a.catalogo?.introDiario && <p className="mut" style={{ margin: '10px 0 0', maxWidth: '56ch' }}>{a.catalogo.introDiario}</p>}
        <div className="tools" style={{ marginTop: 28, borderTop: '1px solid var(--line)' }}>
          <div className="chips" role="group" aria-label="Filtrar entradas">
            <Link className="chip" href="/diario" aria-current={!valida}>Todo</Link>
            {CATEGORIAS_DIARIO.map((c) => (
              <Link key={c} className="chip" href={`/diario?categoria=${encodeURIComponent(c)}`} aria-current={valida === c}>{c}</Link>
            ))}
          </div>
        </div>
        {f ? (
          <Link className="dfeat" href={`/diario/${f.slug}`}>
            <Img media={f.imagen} alt={f.titulo} sizes="(max-width: 860px) 100vw, 58vw" priority />
            <div>
              <span className="kick">{f.categoria}</span>
              <h2 className="h1" style={{ margin: '8px 0 14px' }}>{f.titulo}</h2>
              {f.extracto && <p className="lead" style={{ margin: '0 0 20px' }}>{f.extracto}</p>}
              <span className="lnk">Leer entrada</span>
            </div>
          </Link>
        ) : (
          !list.length && <p className="empty">Todavía no hay entradas en esta categoría.</p>
        )}
        <div className="dgrid">{rest.map((d) => <PostCard key={d.id} d={d} />)}</div>
        <div style={{ height: 'clamp(56px,8vw,110px)' }} />
      </div>
    </section>
  )
}
