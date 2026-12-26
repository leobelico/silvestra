import { payloadClient } from '@/lib/data'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/

export async function POST(req: Request) {
  let body: { email?: string; sitio?: string; origen?: string } = {}
  try {
    body = await req.json()
  } catch {
    return Response.json({ ok: false, error: 'Solicitud inválida.' }, { status: 400 })
  }
  // Campo trampa para robots: una persona nunca lo llena.
  if (body.sitio) return Response.json({ ok: true })
  const email = String(body.email || '').trim().toLowerCase().slice(0, 254)
  if (!EMAIL.test(email)) return Response.json({ ok: false, error: 'Escribe un correo válido, por ejemplo nombre@correo.com.' }, { status: 400 })

  const payload = await payloadClient()
  const ya = await payload.count({ collection: 'suscriptores', where: { email: { equals: email } } })
  if (!ya.totalDocs) {
    await payload.create({
      collection: 'suscriptores',
      overrideAccess: true,
      data: { email, origen: String(body.origen || 'sitio').slice(0, 80) },
    })
  }
  return Response.json({ ok: true })
}
