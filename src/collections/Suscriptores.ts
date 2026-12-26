import type { CollectionConfig } from 'payload'
import { soloAdmin } from './fields'

export const Suscriptores: CollectionConfig = {
  slug: 'suscriptores',
  labels: { singular: 'Suscriptora', plural: 'Suscriptores' },
  admin: {
    useAsTitle: 'email',
    group: 'Tienda',
    defaultColumns: ['email', 'origen', 'createdAt'],
    description: 'Correos que se registraron en el sitio. Puedes exportarlos para tu servicio de correo.',
  },
  defaultSort: '-createdAt',
  // Se crean solo desde el formulario del sitio (servidor), nunca directo por la API pública.
  access: { read: soloAdmin, create: soloAdmin, update: soloAdmin, delete: soloAdmin },
  fields: [
    { name: 'email', label: 'Correo', type: 'email', required: true, unique: true, index: true },
    { name: 'origen', label: 'Dónde se registró', type: 'text', admin: { readOnly: true } },
  ],
}
