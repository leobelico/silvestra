'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'

export type Destacada = {
  slug: string
  nombre: string
  categoria: string
  cientifico?: string | null
  resumen?: string | null
  precio: string
  estado: string
  estadoTxt: string
  img?: { src: string; srcSet?: string; alt: string } | null
}

/** Pieza destacada que cambia sola cada 9 s (se detiene con el cursor encima, con foco, al pausar o con movimiento reducido). */
export function Featured({ piezas }: { piezas: Destacada[] }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(true)
  const box = useRef<HTMLDivElement>(null)

  const otra = useCallback(() => {
    setI((cur) => {
      if (piezas.length < 2) return cur
      let n = cur
      while (n === cur) n = Math.floor(Math.random() * piezas.length)
      return n
    })
  }, [piezas.length])

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    setI(Math.floor(Math.random() * piezas.length))
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [piezas.length])

  useEffect(() => {
    if (reduced || paused || piezas.length < 2) return
    const t = setInterval(() => {
      if (box.current?.matches(':hover, :focus-within')) return
      otra()
    }, 9000)
    return () => clearInterval(t)
  }, [reduced, paused, otra, piezas.length])

  const p = piezas[i]
  if (!p) return null
  return (
    <div className="w feat" ref={box}>
      <div className="fimg">
        {p.img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.img.src} srcSet={p.img.srcSet} sizes="(max-width: 860px) 100vw, 40vw" alt={p.img.alt} loading="lazy" />
        )}
      </div>
      <div aria-live="polite">
        <span className="kick">Pieza destacada, {p.categoria.toLowerCase()}</span>
        <h2 className="h1" style={{ margin: '10px 0 0' }}>{p.nombre}</h2>
        {p.cientifico && (
          <p className="serif" style={{ fontStyle: 'italic', fontSize: 19, margin: '6px 0 0', color: '#CDB9C4' }}>{p.cientifico}</p>
        )}
        {p.resumen && <p className="lead" style={{ margin: '20px 0 0', maxWidth: '40ch' }}>{p.resumen}</p>}
        <p style={{ margin: '20px 0 0' }}>
          <span className="price">{p.precio}</span>&nbsp;&nbsp;
          <span className={`st ${p.estado}`} style={{ color: '#CDB9C4' }}>{p.estadoTxt}</span>
        </p>
        <div className="ctr">
          <Link className="btn lt" href={`/piezas/${p.slug}`}>Ver la pieza</Link>
          {piezas.length > 1 && (
            <button className="lnk" type="button" onClick={otra}>Ver otra pieza</button>
          )}
          {!reduced && piezas.length > 1 && (
            <button className="lnk" type="button" onClick={() => setPaused((x) => !x)}>
              {paused ? 'Reanudar' : 'Pausar'} rotación
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
