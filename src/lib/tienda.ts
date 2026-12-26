import crypto from 'crypto'
import type Stripe from 'stripe'
import type { Payload, Where } from 'payload'
import { absUrl, fotos, siteUrl } from './format'

const MIN = 60 * 1000
/** Stripe exige al menos 30 min de vida para una sesión de pago. */
const VIDA_SESION = 30 * MIN
/** La pieza queda apartada un poco más que la sesión, para cubrir el aviso del webhook. */
const APARTADO = 35 * MIN
/** OXXO da hasta 3 días para pagar la ficha; apartamos 4. */
const APARTADO_OXXO = 4 * 24 * 60 * MIN

export class ErrorTienda extends Error {
  constructor(public codigo: 'no-disponible' | 'apartada' | 'sin-precio' | 'sin-pagos') {
    super(codigo)
  }
}

const activosWhere = (piezaId: number): Where => ({
  and: [
    { pieza: { equals: piezaId } },
    { estado: { in: ['pendiente', 'oxxo'] } },
    { reservadoHasta: { greater_than: new Date().toISOString() } },
  ],
})

/**
 * Crea la sesión de pago. El precio se toma SIEMPRE de la base de datos (nunca del navegador)
 * y la pieza queda apartada mientras se paga, para que una pieza única no se venda dos veces.
 */
export async function crearPago(payload: Payload, stripe: Stripe, piezaId: number) {
  const pieza = await payload.findByID({ collection: 'piezas', id: piezaId, depth: 1, draft: false }).catch(() => null)
  if (!pieza || pieza._status !== 'published') throw new ErrorTienda('no-disponible')
  if (!['unica', 'disponible'].includes(pieza.estado) || pieza.pagoEnLinea === false) throw new ErrorTienda('no-disponible')
  const existencias = pieza.estado === 'unica' ? 1 : Math.max(0, pieza.existencias ?? 0)
  if (existencias < 1) throw new ErrorTienda('no-disponible')
  if (typeof pieza.precio !== 'number' || pieza.precio <= 0) throw new ErrorTienda('sin-precio')

  const enCurso = await payload.count({ collection: 'pedidos', where: activosWhere(pieza.id) })
  if (enCurso.totalDocs >= existencias) throw new ErrorTienda('apartada')

  const token = crypto.randomBytes(18).toString('base64url')
  const ahora = Date.now()
  const pedido = await payload.create({
    collection: 'pedidos',
    overrideAccess: true,
    data: {
      pieza: pieza.id,
      piezaNombre: pieza.nombre,
      monto: pieza.precio,
      estado: 'pendiente',
      reservadoHasta: new Date(ahora + APARTADO).toISOString(),
      tokenCancelar: token,
      modoPrueba: !/^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY || ''),
    },
  })

  // Verificación después de apartar: si dos personas llegaron al mismo tiempo, gana el pedido más antiguo.
  const activos = await payload.find({ collection: 'pedidos', where: activosWhere(pieza.id), sort: 'createdAt', limit: existencias, depth: 0 })
  if (!activos.docs.some((d) => d.id === pedido.id)) {
    await payload.update({ collection: 'pedidos', id: pedido.id, overrideAccess: true, data: { estado: 'cancelado', reservadoHasta: null } })
    throw new ErrorTienda('apartada')
  }

  const foto = fotos(pieza)[0]
  const img = absUrl(foto?.sizes?.tarjeta?.url || foto?.url)
  try {
    const sesion = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'es',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'mxn',
            unit_amount: Math.round(pieza.precio * 100),
            product_data: {
              name: pieza.nombre,
              ...(pieza.materiales ? { description: pieza.materiales } : {}),
              ...(img && img.startsWith('https://') ? { images: [img] } : {}),
            },
          },
        },
      ],
      shipping_address_collection: { allowed_countries: ['MX'] },
      phone_number_collection: { enabled: true },
      expires_at: Math.floor((ahora + VIDA_SESION) / 1000),
      metadata: { pedido: String(pedido.id), pieza: String(pieza.id) },
      payment_intent_data: { metadata: { pedido: String(pedido.id), pieza: String(pieza.id) } },
      success_url: `${siteUrl()}/pedido/gracias?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/tienda/cancelar?pedido=${pedido.id}&t=${token}`,
    })
    await payload.update({ collection: 'pedidos', id: pedido.id, overrideAccess: true, data: { stripeSessionId: sesion.id } })
    return sesion.url as string
  } catch (e) {
    await payload.update({ collection: 'pedidos', id: pedido.id, overrideAccess: true, data: { estado: 'cancelado', reservadoHasta: null } })
    throw e
  }
}

const pedidoDeSesion = async (payload: Payload, s: Stripe.Checkout.Session) => {
  const id = Number(s.metadata?.pedido)
  if (id) return payload.findByID({ collection: 'pedidos', id, depth: 0 }).catch(() => null)
  const r = await payload.find({ collection: 'pedidos', where: { stripeSessionId: { equals: s.id } }, limit: 1, depth: 0 })
  return r.docs[0] ?? null
}

const datosCliente = (s: Stripe.Checkout.Session) => {
  const anyS = s as unknown as {
    collected_information?: { shipping_details?: { name?: string; address?: Stripe.Address } }
    shipping_details?: { name?: string; address?: Stripe.Address }
  }
  const envio = anyS.collected_information?.shipping_details || anyS.shipping_details
  const a = envio?.address
  const direccion = a ? [a.line1, a.line2, a.postal_code && `CP ${a.postal_code}`, a.city, a.state, a.country].filter(Boolean).join(', ') : ''
  return {
    nombre: envio?.name || s.customer_details?.name || '',
    email: s.customer_details?.email || '',
    telefono: s.customer_details?.phone || '',
    direccion,
  }
}

/** Pago confirmado por Stripe (webhook). Es idempotente: si llega dos veces, no descuenta dos veces. */
export async function confirmarPago(payload: Payload, s: Stripe.Checkout.Session) {
  const pedido = await pedidoDeSesion(payload, s)
  if (!pedido || pedido.estado === 'pagado' || pedido.estado === 'revisar') return
  const piezaId = typeof pedido.pieza === 'object' && pedido.pieza ? pedido.pieza.id : (pedido.pieza as number)
  const pieza = await payload.findByID({ collection: 'piezas', id: piezaId, depth: 0, draft: false }).catch(() => null)
  const base = {
    cliente: datosCliente(s),
    stripeSessionId: s.id,
    stripePago: typeof s.payment_intent === 'string' ? s.payment_intent : s.payment_intent?.id || '',
    monto: typeof s.amount_total === 'number' ? s.amount_total / 100 : pedido.monto,
    modoPrueba: !s.livemode,
    reservadoHasta: null,
  }
  const existencias = pieza ? (pieza.estado === 'unica' ? 1 : pieza.existencias ?? 0) : 0
  if (!pieza || pieza.estado === 'vendida' || pieza.estado === 'encargo' || existencias < 1) {
    await payload.update({ collection: 'pedidos', id: pedido.id, overrideAccess: true, data: { ...base, estado: 'revisar' } })
    payload.logger.error(`[tienda] Pedido ${pedido.id} pagado pero la pieza ${piezaId} ya no estaba disponible: revisar y reembolsar.`)
    return
  }
  const quedan = existencias - 1
  await payload.update({
    collection: 'piezas',
    id: pieza.id,
    overrideAccess: true,
    draft: false,
    data: quedan <= 0 ? { estado: 'vendida', existencias: 0 } : { existencias: quedan },
    context: { tienda: true },
  })
  await payload.update({ collection: 'pedidos', id: pedido.id, overrideAccess: true, data: { ...base, estado: 'pagado' } })
}

/** El cliente generó una ficha OXXO: la pieza sigue apartada hasta que pague o venza. */
export async function esperarOxxo(payload: Payload, s: Stripe.Checkout.Session) {
  const pedido = await pedidoDeSesion(payload, s)
  if (!pedido || pedido.estado !== 'pendiente') return
  await payload.update({
    collection: 'pedidos',
    id: pedido.id,
    overrideAccess: true,
    data: { estado: 'oxxo', cliente: datosCliente(s), reservadoHasta: new Date(Date.now() + APARTADO_OXXO).toISOString() },
  })
}

/** Sesión vencida, cancelada o pago OXXO fallido: la pieza se libera. */
export async function liberar(payload: Payload, s: Stripe.Checkout.Session, estado: 'expirado' | 'cancelado') {
  const pedido = await pedidoDeSesion(payload, s)
  if (!pedido || !['pendiente', 'oxxo'].includes(pedido.estado)) return
  await payload.update({ collection: 'pedidos', id: pedido.id, overrideAccess: true, data: { estado, reservadoHasta: null } })
}
