import crypto from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/format'
import { getStripe } from '@/lib/stripe'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** La persona regresó de Stripe sin pagar: se cierra la sesión y se libera la pieza al momento. */
export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get('pedido'))
  const t = req.nextUrl.searchParams.get('t') || ''
  const payload = await payloadClient()
  let destino = '/piezas-unicas'
  if (Number.isInteger(id) && id > 0) {
    const pedido = await payload.findByID({ collection: 'pedidos', id, depth: 1, overrideAccess: true }).catch(() => null)
    const ok =
      pedido?.tokenCancelar &&
      t.length === pedido.tokenCancelar.length &&
      crypto.timingSafeEqual(Buffer.from(t), Buffer.from(pedido.tokenCancelar))
    if (pedido && ok) {
      if (typeof pedido.pieza === 'object' && pedido.pieza?.slug) destino = `/piezas/${pedido.pieza.slug}`
      if (pedido.estado === 'pendiente') {
        const stripe = getStripe()
        if (stripe && pedido.stripeSessionId) await stripe.checkout.sessions.expire(pedido.stripeSessionId).catch(() => null)
        await payload.update({ collection: 'pedidos', id, overrideAccess: true, data: { estado: 'cancelado', reservadoHasta: null } })
      }
    }
  }
  return NextResponse.redirect(`${siteUrl()}${destino}?aviso=cancelado`, 303)
}
