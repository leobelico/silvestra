import type { Metadata } from 'next'
import { Catalogo } from '@/components/Catalogo'

export const metadata: Metadata = { title: 'Archivo de piezas vendidas', alternates: { canonical: '/archivo' } }

export default async function Page({ searchParams }: { searchParams: Promise<{ categoria?: string; mostrar?: string; coleccion?: string }> }) {
  return <Catalogo tab="archivo" sp={await searchParams} />
}