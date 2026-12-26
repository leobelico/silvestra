import type { CollectionConfig } from 'payload'
import { soloAdmin } from './fields'

const webp = { format: 'webp' as const, options: { quality: 82 } }

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Foto', plural: 'Fotos' },
  admin: {
    group: 'Contenido',
    description:
      'Sube aquí las fotos. El archivo que subes se guarda tal cual; el sitio genera copias más ligeras para cada tamaño de pantalla, sin cambiar cómo se ve la pieza.',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  access: {
    read: () => true,
    create: soloAdmin,
    update: soloAdmin,
    delete: soloAdmin,
  },
  fields: [
    {
      name: 'alt',
      label: 'Descripción de la foto',
      type: 'text',
      required: true,
      admin: {
        description: 'Qué se ve en la foto, en una frase. La leen los lectores de pantalla y Google. Ej.: "Arracadas de plata 950 con flores amarillas encapsuladas".',
      },
    },
  ],
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/*'],
    focalPoint: true,
    crop: false,
    imageSizes: [
      { name: 'mini', width: 240, formatOptions: webp },
      { name: 'tarjeta', width: 800, formatOptions: webp },
      { name: 'grande', width: 1600, formatOptions: webp },
    ],
    adminThumbnail: 'mini',
  },
}
