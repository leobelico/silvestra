import type { CollectionConfig } from 'payload'
import { slugField, soloAdmin } from './fields'

export const Paginas: CollectionConfig = {
  slug: 'paginas',
  labels: { singular: 'Página de ayuda', plural: 'Páginas de ayuda' },
  admin: {
    useAsTitle: 'titulo',
    group: 'Contenido',
    description: 'Envíos y devoluciones, cuidado de las piezas, aviso de privacidad… Se enlazan desde el pie de página.',
  },
  access: { read: () => true, create: soloAdmin, update: soloAdmin, delete: soloAdmin },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', required: true },
    { name: 'contenido', label: 'Contenido', type: 'richText' },
    slugField('titulo'),
    { name: 'enPie', label: 'Mostrar en el pie de página', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
}
