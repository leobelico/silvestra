import type Stripe from 'stripe'
import { payloadClient } from '@/lib/data'
import { getStripe } from '@/lib/stripe'
import { confirmarPago, esperarOxxo, liberar } from '@/lib/tienda'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Stripe avisa aquí cuando un pago se completa, vence o falla. Solo este aviso firmado marca una pieza como vendida. */
export async function POST(req: Request) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !secret) return new Response('Pagos no configurados', { status: 503 })

  const firma = req.headers.get('stripe-signature')
  const cuerpo = await req.text()
  let evento: Stripe.Event
  try {
    evento = stripe.webhooks.constructEvent(cuerpo, firma || '', secret)
  } catch {
    return new Response('Firma inválida', { status: 400 })
  }

  const payload = await payloadClient()
  const s = evento.data.object as Stripe.Checkout.Session
  try {
    switch (evento.type) {
      case 'checkout.session.completed':
        if (s.payment_status === 'paid' || s.payment_status === 'no_payment_required') await confirmarPago(payload, s)
        else await esperarOxxo(payload, s)
        break
      case 'checkout.session.async_payment_succeeded':
        await confirmarPago(payload, s)
        break
      case 'checkout.session.async_payment_failed':
        await liberar(payload, s, 'cancelado')
        break
      case 'checkout.session.expired':
        await liberar(payload, s, 'expirado')
        break
    }
  } catch (e) {
    payload.logger.error({ err: e }, `[tienda] Error procesando ${evento.type}`)
    return new Response('Error', { status: 500 }) // Stripe reintentará
  }
  return Response.json({ recibido: true })
}
