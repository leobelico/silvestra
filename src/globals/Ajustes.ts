import type { GlobalConfig } from 'payload'
import { soloAdmin } from '../collections/fields'

export const Ajustes: GlobalConfig = {
  slug: 'ajustes',
  label: 'Contacto, tienda y pie',
  admin: { group: 'Textos del sitio', description: 'Datos de contacto, textos de compra, catálogo, suscripción y pie de página.' },
  access: { read: () => true, update: soloAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contacto',
          name: 'contacto',
          fields: [
            {
              name: 'whatsapp',
              label: 'WhatsApp',
              type: 'text',
              defaultValue: '524444485838',
              admin: { description: 'Con clave de país y sin espacios: 52 + 10 dígitos. Ej.: 524444485838' },
            },
            { name: 'email', label: 'Correo', type: 'email', defaultValue: 'silvestra.joyeria@gmail.com' },
            { name: 'instagram', label: 'Instagram (sin @)', type: 'text', defaultValue: 'silvestra.joyeria' },
            { name: 'ubicacion', label: 'Ubicación', type: 'text', defaultValue: 'Querétaro, México' },
            { name: 'notaTaller', label: 'Nota de la ubicación', type: 'text', defaultValue: '[PENDIENTE: ¿visitas al taller con cita?]' },
          ],
        },
        {
          label: 'Compra',
          name: 'tienda',
          fields: [
            { name: 'envio', label: 'Envío (en la ficha de cada pieza)', type: 'text', defaultValue: 'Desde Querétaro. [PENDIENTE: costos y tiempos de envío]' },
            {
              name: 'pasos',
              label: 'Cómo comprar',
              type: 'array',
              labels: { singular: 'Paso', plural: 'Pasos' },
              fields: [{ name: 'texto', label: 'Paso', type: 'text', required: true }],
            },
            { name: 'notaUnica', label: 'Nota en piezas únicas', type: 'text', defaultValue: 'Existe una sola pieza. Queda apartada para ti mientras completas el pago.' },
            {
              name: 'notaVendida',
              label: 'Mensaje en piezas vendidas',
              type: 'textarea',
              defaultValue: 'Esta pieza ya se vendió y forma parte del archivo de Silvestra. Si te gusta, pregunta por piezas similares o por encargo.',
            },
          ],
        },
        {
          label: 'Catálogo',
          name: 'catalogo',
          fields: [
            { name: 'introColecciones', label: 'Introducción de Colecciones', type: 'textarea', defaultValue: 'Las colecciones reúnen piezas que comparten una misma observación de la naturaleza.' },
            { name: 'introPiezas', label: 'Introducción de Piezas únicas', type: 'textarea', defaultValue: 'Cada pieza parte de un fragmento natural distinto. Puedes ver todo o solo lo disponible.' },
            { name: 'introArchivo', label: 'Introducción del Archivo', type: 'textarea', defaultValue: 'Las piezas vendidas no desaparecen: quedan aquí como parte del archivo de Silvestra.' },
            { name: 'cita', label: 'Cita intercalada en la galería', type: 'textarea', defaultValue: 'De ver con ojos curiosos lo que nos rodea, y prestar singular atención a colores, texturas y formas.' },
            { name: 'lamina', label: 'Lámina de textura intercalada', type: 'upload', relationTo: 'media' },
            { name: 'laminaTexto', label: 'Pie de la lámina', type: 'text', defaultValue: 'Lámina: pétalos blancos preservados' },
            { name: 'introDiario', label: 'Introducción del Diario', type: 'textarea', defaultValue: 'Un cuaderno abierto: inspiraciones botánicas, historias detrás de las piezas, experimentos, bitácoras de colección y observaciones sobre materiales.' },
          ],
        },
        {
          label: 'Suscripción y pie',
          name: 'pie',
          fields: [
            { name: 'suscripcionTitulo', label: 'Título de la suscripción', type: 'text', defaultValue: 'Conoce la primera colección antes que nadie' },
            {
              name: 'suscripcionTexto',
              label: 'Texto de la suscripción',
              type: 'textarea',
              defaultValue: 'Te escribimos cuando haya colección nueva, piezas únicas recién terminadas o una entrada nueva del diario. Pocas veces al año.',
            },
            { name: 'suscripcionGracias', label: 'Mensaje al suscribirse', type: 'text', defaultValue: 'Listo, ya estás en la lista. Gracias por tu interés en Silvestra.' },
            { name: 'descripcion', label: 'Frase bajo el logo', type: 'text', defaultValue: 'Joyería artesanal de autor en plata 950, hecha en Querétaro, México.' },
          ],
        },
        {
          label: 'Google y redes',
          name: 'seo',
          fields: [
            {
              name: 'descripcion',
              label: 'Descripción del sitio',
              type: 'textarea',
              defaultValue: 'Joyería artesanal de autor en plata 950 hecha en Querétaro: piezas únicas que preservan flores, insectos, minerales y texturas de la naturaleza.',
              admin: { description: 'La que muestra Google bajo el nombre del sitio. Unas 150 letras.' },
            },
            { name: 'imagen', label: 'Imagen al compartir el enlace', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}
