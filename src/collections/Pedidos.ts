import type { CollectionConfig } from 'payload'
import { soloAdmin } from './fields'

export const ESTADOS_PEDIDO = [
  { label: 'Esperando pago', value: 'pendiente' },
  { label: 'Pago OXXO pendiente', value: 'oxxo' },
  { label: 'Pagado', value: 'pagado' },
  { label: 'Expirado', value: 'expirado' },
  { label: 'Cancelado', value: 'cancelado' },
  { label: 'Revisar: la pieza ya estaba vendida', value: 'revisar' },
]

const ro = { readOnly: true }

export const Pedidos: CollectionConfig = {
  slug: 'pedidos',
  labels: { singular: 'Pedido', plural: 'Pedidos' },
  admin: {
    useAsTitle: 'piezaNombre',
    group: 'Tienda',
    defaultColumns: ['piezaNombre', 'estado', 'monto', 'envio', 'createdAt'],
    description:
      'Se crean solos cuando alguien paga en línea. El estado de pago lo confirma Stripe; tú solo actualizas el envío.',
  },
  defaultSort: '-createdAt',
  access: { read: soloAdmin, create: () => false, update: soloAdmin, delete: () => false },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'estado', label: 'Pago', type: 'select', required: true, defaultValue: 'pendiente', options: ESTADOS_PEDIDO, admin: ro },
        { name: 'monto', label: 'Monto (MXN)', type: 'number', admin: ro },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'envio',
          label: 'Envío',
          type: 'select',
          defaultValue: 'por-preparar',
          options: [
            { label: 'Por preparar', value: 'por-preparar' },
            { label: 'Enviado', value: 'enviado' },
            { label: 'Entregado', value: 'entregado' },
          ],
        },
        { name: 'guia', label: 'Número de guía', type: 'text' },
      ],
    },
    { name: 'notas', label: 'Notas internas', type: 'textarea' },
    { name: 'pieza', label: 'Pieza', type: 'relationship', relationTo: 'piezas', admin: ro },
    { name: 'piezaNombre', label: 'Nombre de la pieza', type: 'text', admin: ro },
    {
      name: 'cliente',
      label: 'Cliente',
      type: 'group',
      admin: ro,
      fields: [
        { name: 'nombre', label: 'Nombre', type: 'text', admin: ro },
        { name: 'email', label: 'Correo', type: 'text', admin: ro },
        { name: 'telefono', label: 'Teléfono', type: 'text', admin: ro },
        { name: 'direccion', label: 'Dirección de envío', type: 'textarea', admin: ro },
      ],
    },
    { name: 'reservadoHasta', label: 'Pieza apartada hasta', type: 'date', admin: { ...ro, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'modoPrueba', label: 'Pago de prueba', type: 'checkbox', defaultValue: true, admin: { ...ro, position: 'sidebar' } },
    { name: 'stripeSessionId', label: 'Sesión de Stripe', type: 'text', index: true, admin: { ...ro, position: 'sidebar' } },
    { name: 'stripePago', label: 'Pago en Stripe', type: 'text', admin: { ...ro, position: 'sidebar' } },
    { name: 'tokenCancelar', type: 'text', admin: { hidden: true } },
  ],
}
