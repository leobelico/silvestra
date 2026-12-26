import { NextResponse, type NextRequest } from 'next/server'
import { payloadClient } from '@/lib/data'
import { siteUrl } from '@/lib/format'
import { getStripe } from '@/lib/stripe'
import { crearPago, ErrorTienda } from '@/lib/tienda'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const form = await req.formData()
  const id = Number(form.get('pieza'))
  const volver = String(form.get('volver') || '/piezas-unicas')
  const back = (aviso: string) =>
    NextResponse.redirect(`${siteUrl()}${volver.startsWith('/') ? volver : '/piezas-unicas'}?aviso=${aviso}`, 303)

  if (!Number.isInteger(id) || id <= 0) return back('no-disponible')
  const stripe = getStripe()
  if (!stripe) return back('sin-pagos')

  try {
    const url = await crearPago(await payloadClient(), stripe, id)
    return NextResponse.redirect(url, 303)
  } catch (e) {
    if (e instanceof ErrorTienda) return back(e.codigo)
    console.error('[tienda] Error al crear el pago', e)
    return back('error')
  }
}
