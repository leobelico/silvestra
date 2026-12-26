import type { CollectionConfig } from 'payload'
import { publicadoOAdmin, siteUrl, slugField, soloAdmin } from './fields'

export const ESTADOS = [
  { label: 'Pieza única', value: 'unica' },
  { label: 'Disponible', value: 'disponible' },
  { label: 'Por encargo', value: 'encargo' },
  { label: 'Vendida (archivo)', value: 'vendida' },
] as const

export const Piezas: CollectionConfig = {
  slug: 'piezas',
  labels: { singular: 'Pieza', plural: 'Piezas' },
  admin: {
    useAsTitle: 'nombre',
    group: 'Catálogo',
    defaultColumns: ['nombre', 'categoria', 'estado', 'precio', '_status'],
    listSearchableFields: ['nombre', 'materiales'],
    description: 'Cada joya del catálogo. Una pieza vendida se queda en el Archivo y ya no muestra botón de compra.',
    preview: (doc) => (doc?.slug ? `${siteUrl()}/vista-previa?url=/piezas/${doc.slug}` : null),
  },
  defaultSort: 'orden',
  versions: { drafts: true, maxPerDoc: 30 },
  access: { read: publicadoOAdmin, create: soloAdmin, update: soloAdmin, delete: soloAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'La pieza',
          fields: [
            { name: 'nombre', label: 'Nombre', type: 'text', required: true },
            {
              name: 'nombreCientifico',
              label: 'Nombre botánico o científico',
              type: 'text',
              admin: { description: 'Opcional. Se muestra en cursiva bajo el nombre. Ej.: Heterotheca inuloides' },
            },
            {
              name: 'fotos',
              label: 'Fotos',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              admin: { description: 'La primera es la portada. La segunda aparece al pasar el cursor en el catálogo.' },
            },
            {
              name: 'resumen',
              label: 'Descripción corta',
              type: 'textarea',
              admin: { description: 'Una o dos frases. Aparece en la ficha, en la pieza destacada del inicio y en Google.' },
            },
            {
              name: 'descripcion',
              label: 'Descripción conceptual',
              type: 'richText',
              admin: { description: 'Qué se observó, de dónde viene el fragmento natural y qué cuenta la pieza.' },
            },
            { name: 'materiales', label: 'Materiales', type: 'text', admin: { description: 'Ej.: Plata 950, flor silvestre preservada, resina' } },
            { name: 'medidas', label: 'Medidas', type: 'text', admin: { description: 'Vacío = "Por confirmar".' } },
          ],
        },
        {
          label: 'Venta',
          fields: [
            {
              name: 'estado',
              label: 'Estado',
              type: 'select',
              required: true,
              defaultValue: 'unica',
              options: ESTADOS as unknown as { label: string; value: string }[],
              admin: {
                description: 'Pieza única: existe una sola. Disponible: hay existencias. Por encargo: se hace a pedido. Vendida: pasa al Archivo, sin botón de compra.',
              },
            },
            {
              name: 'precio',
              label: 'Precio (MXN)',
              type: 'number',
              min: 0,
              admin: {
                description: 'En pesos mexicanos, sin centavos. Vacío = "Precio por confirmar" y sin pago en línea (solo WhatsApp).',
              },
            },
            {
              name: 'existencias',
              label: 'Existencias',
              type: 'number',
              min: 0,
              defaultValue: 1,
              admin: {
                condition: (_, s) => s?.estado === 'disponible',
                description: 'Cuántas hay. Al llegar a 0 con una venta, la pieza pasa sola a Vendida.',
              },
            },
            {
              name: 'tiempoEncargo',
              label: 'Tiempo de elaboración',
              type: 'text',
              admin: { condition: (_, s) => s?.estado === 'encargo', description: 'Ej.: 3 a 4 semanas' },
            },
            {
              name: 'pagoEnLinea',
              label: 'Permitir pago en línea',
              type: 'checkbox',
              defaultValue: true,
              admin: { description: 'Si lo desactivas, esta pieza solo se compra por WhatsApp.' },
            },
          ],
        },
        {
          label: 'Dónde aparece',
          fields: [
            { name: 'categoria', label: 'Tipo de pieza', type: 'relationship', relationTo: 'categorias', required: true },
            { name: 'coleccion', label: 'Colección', type: 'relationship', relationTo: 'colecciones' },
            {
              name: 'destacada',
              label: 'Mostrar en la selección del inicio',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              name: 'entradaDiario',
              label: 'Historia en el diario',
              type: 'relationship',
              relationTo: 'diario',
              admin: { description: 'Opcional: la entrada del diario que cuenta cómo se hizo.' },
            },
          ],
        },
      ],
    },
    slugField('nombre'),
    { name: 'orden', label: 'Orden en el catálogo', type: 'number', defaultValue: 0, admin: { position: 'sidebar', description: 'Menor = aparece antes.' } },
  ],
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data.estado === 'unica') data.existencias = 1
        return data
      },
    ],
  },
}
