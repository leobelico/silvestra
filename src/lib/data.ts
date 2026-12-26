import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'
import type { Ajuste, Categoria, Coleccione, Diario, Inicio, Media, Pagina, Pieza, Sobre } from '@/payload-types'

export type { Ajuste, Categoria, Diario, Inicio, Media, Pagina, Pieza, Sobre }
export type Coleccion = Coleccione

export const payloadClient = () => getPayload({ config })

/** En vista previa (borradores) se muestra todo; si no, solo lo publicado. */
const esBorrador = async () => {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}
const pub = async (): Promise<Where> => ((await esBorrador()) ? {} : { _status: { equals: 'published' } })

/** Piezas de colecciones en preparación no se muestran en el catálogo público. */
const coleccionVisible: Where = {
  or: [{ coleccion: { exists: false } }, { coleccion: { equals: null } }, { 'coleccion.estado': { equals: 'publicada' } }],
}

export const getAjustes = cache(async () => (await payloadClient()).findGlobal({ slug: 'ajustes', depth: 1 }) as Promise<Ajuste>)
export const getInicio = cache(async () => (await payloadClient()).findGlobal({ slug: 'inicio', depth: 1 }) as Promise<Inicio>)
export const getSobre = cache(async () => (await payloadClient()).findGlobal({ slug: 'sobre', depth: 1 }) as Promise<Sobre>)

export const getCategorias = cache(async () => {
  const r = await (await payloadClient()).find({ collection: 'categorias', limit: 50, sort: 'orden', depth: 0 })
  return r.docs
})

export const getColecciones = cache(async () => {
  const r = await (await payloadClient()).find({ collection: 'colecciones', limit: 50, sort: 'orden', depth: 1 })
  return r.docs
})

export async function getPiezas(opts: { categoria?: string; coleccion?: string; soloDisponibles?: boolean; archivo?: boolean; destacadas?: boolean; limit?: number } = {}) {
  const payload = await payloadClient()
  const and: Where[] = [await pub()]
  if (opts.coleccion) and.push({ 'coleccion.slug': { equals: opts.coleccion } })
  else and.push(coleccionVisible)
  if (opts.categoria) and.push({ 'categoria.slug': { equals: opts.categoria } })
  if (opts.archivo) and.push({ estado: { equals: 'vendida' } })
  if (opts.soloDisponibles) and.push({ estado: { not_equals: 'vendida' } })
  if (opts.destacadas) and.push({ destacada: { equals: true } })
  const r = await payload.find({
    collection: 'piezas',
    where: { and },
    sort: ['orden', '-createdAt'],
    limit: opts.limit ?? 200,
    depth: 1,
    draft: await esBorrador(),
  })
  return r.docs
}

export const getPieza = cache(async (slug: string) => {
  const payload = await payloadClient()
  const r = await payload.find({
    collection: 'piezas',
    where: { and: [{ slug: { equals: slug } }, await pub()] },
    limit: 1,
    depth: 2,
    draft: await esBorrador(),
  })
  return r.docs[0] ?? null
})

export async function getEntradas(opts: { categoria?: string; limit?: number } = {}) {
  const payload = await payloadClient()
  const and: Where[] = [await pub()]
  if (opts.categoria) and.push({ categoria: { equals: opts.categoria } })
  const r = await payload.find({ collection: 'diario', where: { and }, sort: '-fecha', limit: opts.limit ?? 100, depth: 1, draft: await esBorrador() })
  return r.docs
}

export const getEntrada = cache(async (slug: string) => {
  const payload = await payloadClient()
  const r = await payload.find({
    collection: 'diario',
    where: { and: [{ slug: { equals: slug } }, { formato: { not_equals: 'nota' } }, await pub()] },
    limit: 1,
    depth: 2,
    draft: await esBorrador(),
  })
  return r.docs[0] ?? null
})

export const getPaginasPie = cache(async () => {
  const r = await (await payloadClient()).find({ collection: 'paginas', where: { enPie: { equals: true } }, limit: 20, depth: 0, sort: 'createdAt' })
  return r.docs
})

export const getPagina = cache(async (slug: string) => {
  const r = await (await payloadClient()).find({ collection: 'paginas', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return r.docs[0] ?? null
})

/** Pedidos activos (pago en curso) que apartan una pieza en este momento. */
export async function apartadas(piezaId: number) {
  const payload = await payloadClient()
  const r = await payload.count({
    collection: 'pedidos',
    where: {
      and: [
        { pieza: { equals: piezaId } },
        { estado: { in: ['pendiente', 'oxxo'] } },
        { reservadoHasta: { greater_than: new Date().toISOString() } },
      ],
    },
  })
  return r.totalDocs
}

export { esBorrador }
