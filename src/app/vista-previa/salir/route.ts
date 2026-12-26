import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function GET(req: Request) {
  ;(await draftMode()).disable()
  const url = new URL(req.url).searchParams.get('url') || '/'
  redirect(url.startsWith('/') && !url.startsWith('//') ? url : '/')
}
