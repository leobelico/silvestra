import type { Metadata } from 'next'
import { Catalogo } from '@/components/Catalogo'

export const metadata: Metadata = { title: 'Piezas únicas', alternates: { canonical: '/piezas-unicas' } }

export default async function Page({ searchParams }: { searchParams: Promise<{ categoria?: string; mostrar?: string; coleccion?: string }> }) {
  return <Catalogo tab="piezas-unicas" sp={await searchParams} />
}