'use client'

import { useState } from 'react'

export type Foto = { src: string; srcSet?: string; thumb: string; alt: string }

export function PieceGallery({ fotos, nombre }: { fotos: Foto[]; nombre: string }) {
  const [k, setK] = useState(0)
  const f = fotos[k]
  return (
    <div className="fgal">
      <div className="thumbs" role="group" aria-label="Fotos de la pieza">
        {fotos.map((x, i) => (
          <button key={x.src + i} type="button" aria-pressed={i === k} aria-label={`Foto ${i + 1} de ${fotos.length}`} onClick={() => setK(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.thumb} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <div className="fmain">
        {f && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={f.src} srcSet={f.srcSet} sizes="(max-width: 860px) 100vw, 55vw" alt={f.alt || nombre} fetchPriority="high" />
        )}
      </div>
    </div>
  )
}
