import Link from 'next/link'
import type { Media, Pieza } from '@/payload-types'
import { ESTADO_TXT, fotos, precioPieza } from '@/lib/format'
import { Img } from './Img'

const SIZES: Record<string, string> = {
  l: '(max-width: 700px) 100vw, 58vw',
  m: '(max-width: 700px) 100vw, 42vw',
  '': '(max-width: 700px) 50vw, 33vw',
}

export function PieceCard({ p, size = '' }: { p: Pieza; size?: string }) {
  const [f1, f2] = fotos(p)
  const s = SIZES[size.split(' ')[0]] ?? SIZES['']
  return (
    <div className={`it ${size}`}>
      <Link className="card" href={`/piezas/${p.slug}`}>
        <div className="frame">
          <Img media={f1} alt={p.nombre} sizes={s} />
          {f2 && f2.id !== f1?.id && <Img media={f2} alt={`${p.nombre}, otra vista`} sizes={s} />}
        </div>
        <div className="cedula">
          <h3>{p.nombre}</h3>
          <span className="pr">{precioPieza(p)}</span>
          {p.materiales && <span className="mat">{p.materiales}</span>}
          <span className={`st ${p.estado}`}>{ESTADO_TXT[p.estado]}</span>
        </div>
      </Link>
    </div>
  )
}

/** Galería editorial: piezas de distintos tamaños con una cita y una lámina de textura intercaladas. */
export function EditorialGallery({ list, cita, lamina, laminaTexto }: { list: Pieza[]; cita?: string | null; lamina?: Media | null; laminaTexto?: string | null }) {
  const slots = ['l', 'm first', '', '', 'Q', 'm', 'l', '', 'T', '', 'l', 'm', '', '', '']
  const out: React.ReactNode[] = []
  let k = 0
  for (const [i, s] of slots.entries()) {
    if (s === 'Q') {
      if (cita)
        out.push(
          <div className="quote" key={`q${i}`}>
            <p>{cita}</p>
            <Link className="lnk" href="/sobre-silvestra">Sobre Silvestra</Link>
          </div>,
        )
      continue
    }
    if (s === 'T') {
      if (lamina)
        out.push(
          <figure className="lam" style={{ margin: 0 }} key={`t${i}`}>
            <div className="frame"><Img media={lamina} sizes="(max-width: 700px) 100vw, 33vw" /></div>
            {laminaTexto && <p>{laminaTexto}</p>}
          </figure>,
        )
      continue
    }
    if (k >= list.length) break
    const p = list[k++]
    out.push(<PieceCard key={p.id} p={p} size={s} />)
  }
  while (k < list.length) {
    const p = list[k++]
    out.push(<PieceCard key={p.id} p={p} />)
  }
  return <div className="gal">{out}</div>
}

export function EvenGallery({ list }: { list: Pieza[] }) {
  return (
    <div className="gal even">
      {list.map((p) => (
        <PieceCard key={p.id} p={p} />
      ))}
    </div>
  )
}
