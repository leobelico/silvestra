import Link from 'next/link'
import { Featured, type Destacada } from '@/components/Featured'
import { Img } from '@/components/Img'
import { PieceCard } from '@/components/Pieces'
import { PostCard } from '@/components/Posts'
import { getEntradas, getInicio, getPiezas } from '@/lib/data'
import { ESTADO_TXT, fotos, imgProps, nombreCategoria, precioPieza } from '@/lib/format'

export default async function Inicio() {
  const [t, destacadas, todas, entradas] = await Promise.all([
    getInicio(),
    getPiezas({ destacadas: true, limit: 5 }),
    getPiezas({ limit: 60 }),
    getEntradas({ limit: 3 }),
  ])
  const sel = destacadas.length ? destacadas : todas.slice(0, 5)
  const sizes = ['l', 'm first', '', '', '']
  const rotan: Destacada[] = todas
    .filter((p) => fotos(p).length)
    .map((p) => ({
      slug: p.slug!,
      nombre: p.nombre,
      categoria: nombreCategoria(p),
      cientifico: p.nombreCientifico,
      resumen: p.resumen,
      precio: precioPieza(p),
      estado: p.estado,
      estadoTxt: ESTADO_TXT[p.estado],
      img: imgProps(fotos(p)[0], p.nombre),
    }))
  const h = t.hero || {}
  const l = t.lanzamiento || {}

  return (
    <>
      <section className="hero">
        <Img media={h.imagen} priority sizes="100vw" />
        <div className="w g">
          <div>
            <h1>{h.titulo}</h1>
            {h.texto && <p>{h.texto}</p>}
            <div className="acts">
              {h.boton && <Link className="btn lt" href="/piezas-unicas">{h.boton}</Link>}
              {h.enlace && <Link className="lnk" href="/sobre-silvestra">{h.enlace}</Link>}
            </div>
          </div>
          {h.credito && <p className="cred">{h.credito}</p>}
        </div>
      </section>

      {l.mostrar && (
        <div className="launch g">
          <div className="w">
            <b>{l.texto}</b>
            {l.fecha && <span>Fecha de lanzamiento: <strong>{l.fecha}</strong></span>}
            {l.enlace && <a className="lnk" href="#suscripcion">{l.enlace}</a>}
          </div>
        </div>
      )}

      {sel.length > 0 && (
        <section className="sec g">
          <div className="w">
            <div className="sec-h">
              <div>
                <h2 className="h1">{t.piezas?.titulo}</h2>
                {t.piezas?.texto && <p className="mut">{t.piezas.texto}</p>}
              </div>
              {t.piezas?.boton && <Link className="btn ol" href="/piezas-unicas">{t.piezas.boton}</Link>}
            </div>
            <div className="gal">
              {sel.map((p, i) => <PieceCard key={p.id} p={p} size={sizes[i]} />)}
            </div>
          </div>
        </section>
      )}

      {t.destacada?.mostrar && rotan.length > 0 && (
        <section className="sec dark g" aria-label="Pieza destacada">
          <Featured piezas={rotan} />
        </section>
      )}

      {entradas.length > 0 && (
        <section className="sec g">
          <div className="w">
            <div className="sec-h">
              <div>
                <h2 className="h1">{t.diario?.titulo}</h2>
                {t.diario?.texto && <p className="mut">{t.diario.texto}</p>}
              </div>
              {t.diario?.boton && <Link className="btn ol" href="/diario">{t.diario.boton}</Link>}
            </div>
            <div className="dgrid">{entradas.map((d) => <PostCard key={d.id} d={d} />)}</div>
          </div>
        </section>
      )}

      <section className="split malva">
        <Img media={t.sobre?.imagen} sizes="(max-width: 860px) 100vw, 50vw" />
        <div className="tx">
          <h2 className="h1">{t.sobre?.titulo}</h2>
          {t.sobre?.texto && <p className="lead" style={{ margin: 0 }}>{t.sobre.texto}</p>}
          {t.sobre?.boton && <div><Link className="btn lt" href="/sobre-silvestra">{t.sobre.boton}</Link></div>}
        </div>
      </section>
    </>
  )
}
