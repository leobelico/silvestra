import type { Metadata } from 'next'
import Link from 'next/link'
import { Img } from '@/components/Img'
import { getSobre } from '@/lib/data'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSobre()
  return { title: s.titulo || 'Sobre Silvestra', description: s.texto?.slice(0, 160), alternates: { canonical: '/sobre-silvestra' } }
}

export default async function SobrePage() {
  const s = await getSobre()
  const au = s.autora || {}
  return (
    <>
      <section className="g sec">
        <div className="w about">
          <Img media={s.imagen} sizes="(max-width: 860px) 100vw, 40vw" priority />
          <div>
            <h1 className="h1">{s.titulo}</h1>
            {s.texto && <p className="lead" style={{ margin: '22px 0 0', maxWidth: '38ch' }}>{s.texto}</p>}
            {s.valores && s.valores.length > 0 && (
              <div className="vals">
                {s.valores.map((v) => (
                  <div key={v.id}>
                    <h3>{v.titulo}</h3>
                    {v.texto && <p>{v.texto}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="split dark">
        {au.imagen && typeof au.imagen === 'object' ? (
          <Img media={au.imagen} sizes="(max-width: 860px) 100vw, 50vw" />
        ) : (
          <div className="ph" style={{ minHeight: 420 }}>Retrato de la autora en el taller<br />(provisional)</div>
        )}
        <div className="tx">
          <h2 className="h2">{au.titulo}</h2>
          {au.texto && <p style={{ margin: 0, maxWidth: '48ch' }}>{au.texto}</p>}
          {au.boton && <div><Link className="btn lt" href="/piezas-unicas">{au.boton}</Link></div>}
        </div>
      </section>
    </>
  )
}
