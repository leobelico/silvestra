'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

const NAV = [
  { href: '/colecciones', label: 'Colecciones', match: ['/colecciones'] },
  { href: '/piezas-unicas', label: 'Piezas únicas', match: ['/piezas-unicas', '/archivo', '/piezas/'] },
  { href: '/diario', label: 'Diario', match: ['/diario'] },
  { href: '/sobre-silvestra', label: 'Sobre Silvestra', match: ['/sobre-silvestra'] },
]

export function Header({ logo }: { logo: ReactNode }) {
  const path = usePathname() || '/'
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])

  return (
    <header className={`top g${open ? ' open' : ''}`} id="top">
      <div className="w">
        {logo}
        <button className="menu" type="button" aria-expanded={open} aria-controls="nav" onClick={() => setOpen((o) => !o)}>
          Menú
        </button>
        <nav className="nav" id="nav" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={n.match.some((m) => path.startsWith(m)) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
          <a href="#contacto" onClick={() => setOpen(false)}>
            Contacto
          </a>
        </nav>
      </div>
    </header>
  )
}
