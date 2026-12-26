import type { CollectionConfig } from 'payload'
import { slugField, soloAdmin } from './fields'

export const Categorias: CollectionConfig = {
  slug: 'categorias',
  labels: { singular: 'Tipo de pieza', plural: 'Tipos de pieza' },
  admin: {
    useAsTitle: 'nombre',
    group: 'Catálogo',
    defaultColumns: ['nombre', 'orden'],
    description: 'Aretes, collares, broches, anillos… Aparecen como filtros en el catálogo.',
  },
  defaultSort: 'orden',
  access: { read: () => true, create: soloAdmin, update: soloAdmin, delete: soloAdmin },
  fields: [
    { name: 'nombre', label: 'Nombre', type: 'text', required: true },
    slugField('nombre'),
    { name: 'orden', label: 'Orden en los filtros', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
