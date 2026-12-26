import Link from 'next/link'
import type { Diario } from '@/payload-types'
import { Img } from './Img'

export function PostCard({ d }: { d: Diario }) {
  if (d.formato === 'nota')
    return (
      <div className="post nota">
        <h3>{d.titulo}</h3>
        <div>
          <span className="kick">{d.categoria}</span>
          {d.extracto && <p style={{ color: 'var(--ink)' }}>{d.extracto}</p>}
        </div>
      </div>
    )
  return (
    <Link className={`post${d.formato === 'bitacora' ? ' bita' : ''}`} href={`/diario/${d.slug}`}>
      <Img media={d.imagen} alt={d.titulo} sizes="120px" />
      <span className="kick">{d.categoria}</span>
      <h3>{d.titulo}</h3>
      {d.extracto && <p>{d.extracto}</p>}
    </Link>
  )
}
