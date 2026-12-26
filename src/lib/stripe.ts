import Stripe from 'stripe'

/**
 * Devuelve el cliente de Stripe solo si hay llave y, en caso de ser una llave real (sk_live),
 * solo si PAGOS_REALES=si. Así nunca se activan cobros reales por accidente.
 */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  const real = /^(sk|rk)_live_/.test(key)
  if (real && process.env.PAGOS_REALES !== 'si') {
    console.error('[tienda] Llave real de Stripe detectada pero PAGOS_REALES no es "si": el pago en línea queda desactivado.')
    return null
  }
  return new Stripe(key)
}

export const pagosActivos = () => getStripe() !== null
