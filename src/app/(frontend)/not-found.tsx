import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="g nf">
      <div className="w">
        <h1 className="h1">Esta página no existe</h1>
        <p className="lead" style={{ margin: '18px 0 28px' }}>Puede que la pieza haya cambiado de dirección. Desde el catálogo encontrarás todas las piezas, también las del archivo.</p>
        <Link className="btn" href="/piezas-unicas">Ir al catálogo</Link>
      </div>
    </section>
  )
}
