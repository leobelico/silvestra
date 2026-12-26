import type { GlobalConfig } from 'payload'
import { soloAdmin } from '../collections/fields'

export const Sobre: GlobalConfig = {
  slug: 'sobre',
  label: 'Sobre Silvestra',
  admin: { group: 'Textos del sitio' },
  access: { read: () => true, update: soloAdmin },
  fields: [
    { name: 'titulo', label: 'Título', type: 'text', defaultValue: 'Sobre Silvestra' },
    {
      name: 'texto',
      label: 'Texto principal',
      type: 'textarea',
      defaultValue:
        'De ver con ojos curiosos lo que nos rodea, y prestar singular atención a colores, texturas y formas. Así nace Silvestra Joyería; preservamos y reinterpretamos fragmentos de la naturaleza para convertirlos en piezas que puedan permanecer.',
    },
    { name: 'imagen', label: 'Foto', type: 'upload', relationTo: 'media' },
    {
      name: 'valores',
      label: 'Valores',
      type: 'array',
      labels: { singular: 'Valor', plural: 'Valores' },
      fields: [
        { name: 'titulo', label: 'Título', type: 'text', required: true },
        { name: 'texto', label: 'Texto', type: 'textarea' },
      ],
    },
    {
      name: 'autora',
      label: 'Quién está detrás',
      type: 'group',
      fields: [
        { name: 'titulo', label: 'Título', type: 'text', defaultValue: 'Quién está detrás' },
        { name: 'texto', label: 'Texto', type: 'textarea', defaultValue: '[PENDIENTE: historia personal, formación y visión artística de la autora]' },
        { name: 'imagen', label: 'Retrato', type: 'upload', relationTo: 'media', admin: { description: 'Vacío = se muestra un recuadro provisional.' } },
        { name: 'boton', label: 'Botón', type: 'text', defaultValue: 'Ver las piezas' },
      ],
    },
  ],
}
