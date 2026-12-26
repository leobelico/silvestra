import Link from 'next/link'
import { LOGO_SVG } from './logo-svg'

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Silvestra Joyería, inicio">
      <span aria-hidden="true" style={{ display: 'block' }} dangerouslySetInnerHTML={{ __html: LOGO_SVG }} />
    </Link>
  )
}
