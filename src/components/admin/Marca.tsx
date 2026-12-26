import { LOGO_SVG } from '../logo-svg'

export function Logo() {
  return (
    <div className="silv-logo">
      <span aria-hidden dangerouslySetInnerHTML={{ __html: LOGO_SVG }} />
      <span className="silv-logo-sub">Panel de la tienda</span>
    </div>
  )
}

export function Icono() {
  return (
    <span className="silv-icono" aria-label="Silvestra">
      S
    </span>
  )
}
