import Link from 'next/link'
import { getAjustes, getCategorias, getColecciones, getPiezas } from '@/lib/data'
import { Img } from './Img'
import { EditorialGallery, EvenGallery } from './Pieces'

type Tab = 'colecciones' | 'piezas-unicas' | 'archivo'
type SP = { categoria?: string; mostrar?: string; coleccion?: string }

const TABS: [Tab, string][] = [
  ['colecciones', 'Colecciones'],
  ['piezas-unicas', 'Piezas únicas'],
  ['archivo', 'Archivo'],
]

const qs = (base: string, p: Record<string, string | undefined>) => {
  const s = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]).toString()
  return s ? `${base}?${s}` : base
}

export async function Catalogo({ tab, sp }: { tab: Tab; sp: SP }) {
  const a = await getAjustes()
  const cat = a.catalogo || {}
  const intro = { colecciones: cat.introColecciones, 'piezas-unicas': cat.introPiezas, archivo: cat.introArchivo }[tab]

  return (
    <>
      <section className="g cat-h">
        <div className="w">
          <h1 className="h1">Catálogo</h1>
          {intro && <p className="mut" style={{ margin: '10px 0 0', maxWidth: '56ch' }}>{intro}</p>}
          <nav className="tabs" aria-label="Secciones del catálogo">
            {TABS.map(([h, t]) => (
              <Link key={h} href={`/${h}`} aria-current={h === tab ? 'page' : undefined}>{t}</Link>
            ))}
          </nav>
          <div style={{ paddingTop: 32 }}>{tab === 'colecciones' ? await Colecciones() : await Lista({ tab, sp })}</div>
        </div>
      </section>
      <div style={{ height: 'clamp(56px,8vw,110px)' }} />
    </>
  )
}

async function Colecciones() {
  const [cols, unicas, archivo] = await Promise.all([getColecciones(), getPiezas({ limit: 1 }), getPiezas({ archivo: true, limit: 1 })])
  const f1 = unicas[0]?.fotos?.[0]
  const f2 = archivo[0]?.fotos?.[0]
  return (
    <>
      {cols.map((c) => (
        <article className="colfeat" key={c.id}>
          {c.imagen && typeof c.imagen === 'object' ? (
            <Img media={c.imagen} sizes="(max-width: 860px) 100vw, 58vw" />
          ) : (
            <div className="ph">Imagen de la colección<br />(provisional)</div>
          )}
          <div className="tx">
            <span className="kick" style={{ color: 'var(--man)' }}>{c.estado === 'preparacion' ? 'En preparación' : 'Colección'}</span>
            <h2 className="h2">{c.nombre}</h2>
            {c.descripcion && <p style={{ margin: 0 }}>{c.descripcion}</p>}
            <dl>
              {c.lanzamiento && (<><dt>Lanzamiento</dt><dd>{c.lanzamiento}</dd></>)}
              <dt>Nombre</dt><dd>{c.nombreDefinitivo || 'Por anunciar'}</dd>
            </dl>
            <div>
              {c.estado === 'publicada' ? (
                <Link className="btn lt" href={qs('/piezas-unicas', { coleccion: c.slug || undefined })}>Ver las piezas</Link>
              ) : (
                <a className="btn lt" href="#suscripcion">Avísame del lanzamiento</a>
              )}
            </div>
          </div>
        </article>
      ))}
      <div className="cols">
        <Link className="colcard" href="/piezas-unicas">
          <Img media={typeof f1 === 'object' ? f1 : null} sizes="(max-width: 860px) 50vw, 25vw" />
          <div>
            <h3 className="h2" style={{ fontSize: 28 }}>Piezas únicas</h3>
            <p>Piezas irrepetibles hechas a partir de un fragmento natural distinto cada vez.</p>
            <span className="lnk" style={{ alignSelf: 'start' }}>Ver piezas</span>
          </div>
        </Link>
        <Link className="colcard" href="/archivo">
          <Img media={typeof f2 === 'object' ? f2 : null} sizes="(max-width: 860px) 50vw, 25vw" />
          <div>
            <h3 className="h2" style={{ fontSize: 28 }}>Archivo</h3>
            <p>Piezas que ya encontraron dueño y siguen formando parte de la historia de Silvestra.</p>
            <span className="lnk" style={{ alignSelf: 'start' }}>Ver archivo</span>
          </div>
        </Link>
      </div>
    </>
  )
}

async function Lista({ tab, sp }: { tab: Tab; sp: SP }) {
  const base = `/${tab}`
  const soloDisp = tab !== 'archivo' && sp.mostrar === 'disponibles'
  const [a, cats, list, cols] = await Promise.all([
    getAjustes(),
    getCategorias(),
    getPiezas({ categoria: sp.categoria, coleccion: sp.coleccion, soloDisponibles: soloDisp, archivo: tab === 'archivo' }),
    sp.coleccion ? getColecciones() : Promise.resolve([]),
  ])
  const col = cols.find((c) => c.slug === sp.coleccion)
  const full = tab === 'piezas-unicas' && !sp.categoria && !soloDisp && !sp.coleccion
  const lam = typeof a.catalogo?.lamina === 'object' ? a.catalogo.lamina : null

  return (
    <>
      <div className="tools">
        <div className="chips" role="group" aria-label="Filtrar por tipo de pieza">
          <Link className="chip" href={qs(base, { mostrar: sp.mostrar, coleccion: sp.coleccion })} aria-current={!sp.categoria}>Todas</Link>
          {cats.map((c) => (
            <Link key={c.id} className="chip" href={qs(base, { categoria: c.slug || undefined, mostrar: sp.mostrar, coleccion: sp.coleccion })} aria-current={sp.categoria === c.slug}>
              {c.nombre}
            </Link>
          ))}
        </div>
        {tab !== 'archivo' && (
          <p className="sw" style={{ margin: 0 }}>
            Mostrar&nbsp;
            <Link href={qs(base, { categoria: sp.categoria, coleccion: sp.coleccion })} aria-current={!soloDisp}>todas</Link>
            <span aria-hidden="true">/</span>
            <Link href={qs(base, { categoria: sp.categoria, coleccion: sp.coleccion, mostrar: 'disponibles' })} aria-current={soloDisp}>solo disponibles</Link>
          </p>
        )}
      </div>
      <p className="count" style={{ margin: '-36px 0 32px' }}>
        {col ? `${col.nombre}: ` : ''}
        {list.length} {list.length === 1 ? 'pieza' : 'piezas'}
        {tab === 'archivo' ? ' en el archivo' : ''}
        {col && <>. <Link href={qs(base, { categoria: sp.categoria, mostrar: sp.mostrar })}>Ver todas las colecciones</Link></>}
      </p>
      {list.length ? (
        full ? <EditorialGallery list={list} cita={a.catalogo?.cita} lamina={lam} laminaTexto={a.catalogo?.laminaTexto} /> : <EvenGallery list={list} />
      ) : (
        <p className="empty">
          No hay piezas con este filtro. <Link className="lnk" href={base}>Ver todas</Link>
        </p>
      )}
    </>
  )
}
