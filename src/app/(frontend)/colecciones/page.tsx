import type { Metadata } from 'next'
import { Catalogo } from '@/components/Catalogo'

export const metadata: Metadata = { title: 'Colecciones', alternates: { canonical: '/colecciones' } }

export default async function Page({ searchParams }: { searchParams: Promise<{ categoria?: string; mostrar?: string; coleccion?: string }> }) {
  return <Catalogo tab="colecciones" sp={await searchParams} />
}