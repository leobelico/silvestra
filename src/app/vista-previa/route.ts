import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { payloadClient } from '@/lib/data'

export const dynamic = 'force-dynamic'

/** Vista previa de borradores: solo para quien inició sesión en el panel. */
export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get('url') || '/'
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response('Inicia sesión en el panel para ver borradores.', { status: 401 })
  const destino = url.startsWith('/') && !url.startsWith('//') ? url : '/'
  ;(await draftMode()).enable()
  redirect(destino)
}
