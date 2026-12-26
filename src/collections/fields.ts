import type { Access, Field } from 'payload'

export const slugify = (s: string) =>
  s
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Campo de dirección web (slug) que se llena solo a partir de otro campo. */
export const slugField = (from: string): Field => ({
  name: 'slug',
  label: 'Dirección web',
  type: 'text',
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Se crea sola a partir del nombre. Cámbiala solo si sabes lo que haces: los enlaces antiguos dejarán de funcionar.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const src = data?.[from]
        return typeof src === 'string' ? slugify(src) : value
      },
    ],
  },
})

export const soloAdmin: Access = ({ req }) => Boolean(req.user)

/** Público ve solo lo publicado; quien inició sesión ve todo (borradores incluidos). */
export const publicadoOAdmin: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
