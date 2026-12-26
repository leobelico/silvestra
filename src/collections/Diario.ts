import type { CollectionConfig } from 'payload'
import { publicadoOAdmin, siteUrl, slugField, soloAdmin } from './fields'

export const CATEGORIAS_DIARIO = [
  'Inspiraciones botánicas',
  'Historias de piezas',
  'Experimentación y procesos',
  'Bitácoras de colección',
  'Materiales y naturaleza',
]

export const Diario: CollectionConfig = {
  slug: 'diario',
  labels: { singular: 'Entrada del diario', plural: 'Diario' },
  admin: {
    useAsTitle: 'titulo',
    group: 'Contenido',
    defaultColumns: ['titulo', 'categoria', 'fecha', '_status'],
    preview: (doc) => (doc?.slug ? `${siteUrl()}/vista-previa?url=/diario/${doc.slug}` : null),
  },
  defaultSort: '-fecha',
  versions: { drafts: true, maxPerDoc: 30 },
  access: { read: publicadoOAdmin, create: soloAdmin, update: soloAdmin, delete: soloAdmin },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    {
      name: 'formato',
      label: 'Formato',
      type: 'select',
      required: true,
      defaultValue: 'entrada',
      options: [
        { label: 'Entrada con foto', value: 'entrada' },
        { label: 'Nota breve (recuadro amarillo, sin foto ni página propia)', value: 'nota' },
        { label: 'Bitácora (con línea superior)', value: 'bitacora' },
      ],
    },
    {
      name: 'categoria',
      label: 'Categoría',
      type: 'select',
      required: true,
      options: CATEGORIAS_DIARIO.map((c) => ({ label: c, value: c })),
    },
    { name: 'extracto', label: 'Extracto', type: 'textarea', admin: { description: 'Una frase que invite a leer. Aparece en las tarjetas y en Google.' } },
    {
      name: 'imagen',
      label: 'Foto principal',
      type: 'upload',
      relationTo: 'media',
      admin: { condition: (_, s) => s?.formato !== 'nota' },
    },
    {
      name: 'cuerpo',
      label: 'Texto de la entrada',
      type: 'richText',
      admin: {
        condition: (_, s) => s?.formato !== 'nota',
        description: 'Puedes agregar fotos, citas y el bloque "Par de fotos" con el botón + o escribiendo "/".',
      },
    },
    { name: 'pieRelacionado', label: 'Pie de foto de la pieza', type: 'text', admin: { condition: (_, s) => s?.formato !== 'nota' } },
    { name: 'piezaRelacionada', label: 'Pieza relacionada', type: 'relationship', relationTo: 'piezas' },
    slugField('titulo'),
    {
      name: 'fecha',
      label: 'Fecha',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
    },
  ],
}
