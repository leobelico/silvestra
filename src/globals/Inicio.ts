import type { GlobalConfig } from 'payload'
import { soloAdmin } from '../collections/fields'

export const Inicio: GlobalConfig = {
  slug: 'inicio',
  label: 'Página de inicio',
  admin: { group: 'Textos del sitio', description: 'Todo lo que se lee en la portada. Los cambios se ven en el sitio al guardar.' },
  access: { read: () => true, update: soloAdmin },
  fields: [
    {
      name: 'hero',
      label: 'Portada',
      type: 'group',
      fields: [
        { name: 'titulo', label: 'Frase principal', type: 'text', required: true, defaultValue: 'Joyería inspirada en la materia orgánica' },
        {
          name: 'texto',
          label: 'Texto',
          type: 'textarea',
          defaultValue: 'Piezas de autor en plata 950 que preservan y reinterpretan fragmentos de la naturaleza: flores, insectos, minerales y texturas.',
        },
        { name: 'imagen', label: 'Foto de fondo', type: 'upload', relationTo: 'media', admin: { description: 'Una textura macro, no una pieza.' } },
        { name: 'credito', label: 'Pie de la foto', type: 'text', defaultValue: 'Orquídea preservada en resina, detalle macro del taller' },
        { name: 'boton', label: 'Botón principal', type: 'text', defaultValue: 'Explorar las piezas' },
        { name: 'enlace', label: 'Enlace secundario', type: 'text', defaultValue: 'Conocer Silvestra' },
      ],
    },
    {
      name: 'lanzamiento',
      label: 'Franja de lanzamiento (lavanda)',
      type: 'group',
      fields: [
        { name: 'mostrar', label: 'Mostrar la franja', type: 'checkbox', defaultValue: true },
        { name: 'texto', label: 'Texto', type: 'text', defaultValue: 'Estamos preparando la primera colección de Silvestra.' },
        { name: 'fecha', label: 'Fecha de lanzamiento', type: 'text', defaultValue: 'Primavera 2027' },
        { name: 'enlace', label: 'Texto del enlace', type: 'text', defaultValue: 'Avísame' },
      ],
    },
    {
      name: 'piezas',
      label: 'Sección de piezas únicas',
      type: 'group',
      admin: { description: 'Las piezas que aparecen se eligen en cada pieza con "Mostrar en la selección del inicio".' },
      fields: [
        { name: 'titulo', label: 'Título', type: 'text', defaultValue: 'Piezas únicas' },
        { name: 'texto', label: 'Texto', type: 'textarea', defaultValue: 'Cada pieza nace de un fragmento distinto de la naturaleza. La mayoría existe una sola vez.' },
        { name: 'boton', label: 'Botón', type: 'text', defaultValue: 'Ver el catálogo completo' },
      ],
    },
    {
      name: 'destacada',
      label: 'Pieza destacada (rota sola)',
      type: 'group',
      fields: [{ name: 'mostrar', label: 'Mostrar la pieza destacada', type: 'checkbox', defaultValue: true }],
    },
    {
      name: 'diario',
      label: 'Sección del diario',
      type: 'group',
      fields: [
        { name: 'titulo', label: 'Título', type: 'text', defaultValue: 'Diario' },
        { name: 'texto', label: 'Texto', type: 'textarea', defaultValue: 'Inspiraciones, historias de piezas, procesos y bitácoras.' },
        { name: 'boton', label: 'Botón', type: 'text', defaultValue: 'Leer el diario' },
      ],
    },
    {
      name: 'sobre',
      label: 'Bloque "Sobre Silvestra" (malva)',
      type: 'group',
      fields: [
        { name: 'titulo', label: 'Título', type: 'text', defaultValue: 'Sobre Silvestra' },
        {
          name: 'texto',
          label: 'Texto',
          type: 'textarea',
          defaultValue: 'De ver con ojos curiosos lo que nos rodea, y prestar singular atención a colores, texturas y formas. Así nace Silvestra Joyería.',
        },
        { name: 'imagen', label: 'Foto', type: 'upload', relationTo: 'media' },
        { name: 'boton', label: 'Botón', type: 'text', defaultValue: 'Leer la historia' },
      ],
    },
  ],
}
