import type { Metadata } from 'next'
import Link from 'next/link'
import { payloadClient } from '@/lib/data'

export const metadata: Metadata = { title: 'Gracias por tu compra', robots: { index: false } }

export default async function Gracias({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams
  const payload = await payloadClient()
  const r = session_id
    ? await payload.find({ collection: 'pedidos', where: { stripeSessionId: { equals: session_id } }, limit: 1, depth: 0, overrideAccess: true })
    : { docs: [] }
  const p = r.docs[0]

  let titulo = 'Gracias por tu compra'
  let texto = 'Estamos confirmando tu pago. En unos momentos recibirás un correo de Stripe con el recibo.'
  if (p?.estado === 'pagado') texto = `Tu pago por "${p.piezaNombre}" está confirmado. Te escribiremos para coordinar el envío.`
  if (p?.estado === 'oxxo') {
    titulo = 'Tu ficha de OXXO está lista'
    texto = `Apartamos "${p.piezaNombre}" mientras realizas el pago en OXXO. Cuando se acredite te avisaremos para coordinar el envío.`
  }
  if (p?.estado === 'revisar') texto = 'Recibimos tu pago, pero necesitamos confirmar algo sobre la pieza. Te escribiremos muy pronto.'

  return (
    <section className="g">
      <div className="gracias">
        <h1 className="h1">{titulo}</h1>
        <p className="lead">{texto}</p>
        <Link className="btn" href="/piezas-unicas">Seguir viendo piezas</Link>
      </div>
    </section>
  )
}
