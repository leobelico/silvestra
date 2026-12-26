/**
 * Prueba de la lógica de venta con un Stripe simulado (no se conecta a Stripe ni cobra nada).
 * Uso: npm run payload run src/scripts/prueba-tienda.ts
 * Deja la base de datos como estaba.
 */
import config from '@payload-config'
import assert from 'assert/strict'
import { getPayload } from 'payload'
import type Stripe from 'stripe'
import { confirmarPago, crearPago, ErrorTienda, liberar } from '../lib/tienda'

const payload = await getPayload({ config })
let n = 0
const stripe = {
  checkout: { sessions: { create: async () => ({ id: `cs_test_sim_${++n}`, url: `https://checkout.stripe.test/${n}` }) } },
} as unknown as Stripe

const codigo = async (fn: () => Promise<unknown>) => {
  try {
    await fn()
    return 'ok'
  } catch (e) {
    return e instanceof ErrorTienda ? e.codigo : `error: ${(e as Error).message}`
  }
}
const sesion = (id: string, pedido: number | string, extra: object = {}) =>
  ({ id, metadata: { pedido: String(pedido) }, payment_status: 'paid', livemode: false, amount_total: 120000, customer_details: { name: 'Prueba', email: 'prueba@example.com', phone: '+520000000000' }, ...extra }) as unknown as Stripe.Checkout.Session

const r = await payload.find({ collection: 'piezas', where: { slug: { equals: 'aretes-de-amapolas' } }, limit: 1 })
const pieza = r.docs[0]
const original = { estado: pieza.estado, precio: pieza.precio ?? null, existencias: pieza.existencias }
const pedidosAntes = (await payload.find({ collection: 'pedidos', limit: 1000, depth: 0 })).docs.map((d) => d.id)

try {
  await payload.update({ collection: 'piezas', id: pieza.id, draft: false, data: { estado: 'unica', precio: null } })
  assert.equal(await codigo(() => crearPago(payload, stripe, pieza.id)), 'sin-precio', 'sin precio no se puede pagar')

  await payload.update({ collection: 'piezas', id: pieza.id, draft: false, data: { precio: 1200 } })
  assert.equal(await codigo(() => crearPago(payload, stripe, pieza.id)), 'ok', 'primer pago se crea')
  assert.equal(await codigo(() => crearPago(payload, stripe, pieza.id)), 'apartada', 'segunda persona ve la pieza apartada')

  const p1 = (await payload.find({ collection: 'pedidos', where: { stripeSessionId: { equals: 'cs_test_sim_1' } }, limit: 1 })).docs[0]
  assert.equal(p1.monto, 1200, 'el monto viene del servidor')

  // Simultáneos: dos pedidos a la vez sobre una pieza libre → solo uno gana.
  await liberar(payload, sesion('cs_test_sim_1', p1.id), 'expirado')
  const dos = await Promise.all([codigo(() => crearPago(payload, stripe, pieza.id)), codigo(() => crearPago(payload, stripe, pieza.id))])
  assert.equal(dos.filter((x) => x === 'ok').length, 1, `en simultáneo solo uno gana (${dos.join(', ')})`)

  const activo = (await payload.find({ collection: 'pedidos', where: { and: [{ pieza: { equals: pieza.id } }, { estado: { equals: 'pendiente' } }] }, limit: 1 })).docs[0]
  await confirmarPago(payload, sesion(activo.stripeSessionId!, activo.id))
  await confirmarPago(payload, sesion(activo.stripeSessionId!, activo.id)) // aviso repetido: no debe descontar dos veces
  const vendida = await payload.findByID({ collection: 'piezas', id: pieza.id, draft: false })
  assert.equal(vendida.estado, 'vendida', 'tras el webhook la pieza queda vendida')
  const pagado = await payload.findByID({ collection: 'pedidos', id: activo.id })
  assert.equal(pagado.estado, 'pagado')
  assert.equal(pagado.cliente?.email, 'prueba@example.com')

  assert.equal(await codigo(() => crearPago(payload, stripe, pieza.id)), 'no-disponible', 'vendida ya no se puede comprar')

  // Doble venta tardía (p. ej. OXXO pagado después): queda marcado para revisar.
  const viejo = await payload.create({ collection: 'pedidos', overrideAccess: true, data: { pieza: pieza.id, piezaNombre: pieza.nombre, monto: 1200, estado: 'oxxo' } })
  await confirmarPago(payload, sesion('cs_test_sim_tarde', viejo.id))
  assert.equal((await payload.findByID({ collection: 'pedidos', id: viejo.id })).estado, 'revisar', 'pago tardío de pieza vendida → revisar')

  console.log('\nTODAS LAS PRUEBAS PASARON')
} finally {
  await payload.update({ collection: 'piezas', id: pieza.id, draft: false, data: original as never })
  await payload.delete({ collection: 'pedidos', where: { id: { not_in: pedidosAntes.length ? pedidosAntes : [0] } }, overrideAccess: true })
  process.exit(0)
}
