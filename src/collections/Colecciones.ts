import type { CollectionConfig } from 'payload'
import { slugField, soloAdmin } from './fields'

export const Colecciones: CollectionConfig = {
  slug: 'colecciones',
  labels: { singular: 'Colección', plural: 'Colecciones' },
  admin: {
    useAsTitle: 'nombre',
    group: 'Catálogo',
    defaultColumns: ['nombre', 'estado', 'lanzamiento'],
  },
  defaultSort: 'orden',
  access: { read: () => true, create: soloAdmin, update: soloAdmin, delete: soloAdmin },
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    {
      name: 'estado',
      label: 'Estado',
      type: 'select',
      required: true,
      defaultValue: 'preparacion',
      options: [
        { label: 'En preparación', value: 'preparacion' },
        { label: 'Publicada', value: 'publicada' },
      ],
      admin: { position: 'sidebar', description: 'Mientras esté en preparación, sus piezas no aparecen en el catálogo.' },
    },
    { name: 'descripcion', label: 'Descripción', type: 'textarea' },
    { name: 'lanzamiento', label: 'Lanzamiento', type: 'text', admin: { description: 'Ej.: Primavera 2027' } },
    { name: 'nombreDefinitivo', label: 'Nombre definitivo', type: 'text', admin: { description: 'Vacío = se muestra "Por anunciar".' } },
    { name: 'imagen', label: 'Imagen', type: 'upload', relationTo: 'media' },
    slugField('nombre'),
    { name: 'orden', label: 'Orden', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
