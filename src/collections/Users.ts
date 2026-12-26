import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuaria', plural: 'Usuarias del panel' },
  admin: {
    useAsTitle: 'email',
    group: 'Configuración',
    description: 'Personas que pueden entrar a este panel.',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  fields: [{ name: 'nombre', label: 'Nombre', type: 'text' }],
}
