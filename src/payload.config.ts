import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { importExportPlugin } from '@payloadcms/plugin-import-export'
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { es } from '@payloadcms/translations/languages/es'
import path from 'path'
import { buildConfig, type Block } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Categorias } from './collections/Categorias'
import { Colecciones } from './collections/Colecciones'
import { Diario } from './collections/Diario'
import { Media } from './collections/Media'
import { Paginas } from './collections/Paginas'
import { Pedidos } from './collections/Pedidos'
import { Piezas } from './collections/Piezas'
import { Suscriptores } from './collections/Suscriptores'
import { Users } from './collections/Users'
import { Ajustes } from './globals/Ajustes'
import { Inicio } from './globals/Inicio'
import { Sobre } from './globals/Sobre'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const ParFotos: Block = {
  slug: 'parFotos',
  labels: { singular: 'Par de fotos', plural: 'Pares de fotos' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'izquierda', label: 'Foto izquierda', type: 'upload', relationTo: 'media', required: true },
        { name: 'derecha', label: 'Foto derecha', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    { name: 'pie', label: 'Pie de foto', type: 'text' },
  ],
}

const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || 'file:./silvestra.db'
if (process.env.VERCEL && !dbUrl.startsWith('postgres')) {
  throw new Error(
    'Falta la base de datos: en Vercel conecta una base Neon (Storage) para que exista DATABASE_URL. La base local SQLite no funciona en Vercel.',
  )
}
const db = dbUrl.startsWith('postgres')
  ? postgresAdapter({ pool: { connectionString: dbUrl }, migrationDir: path.resolve(dirname, 'migrations') })
  : sqliteAdapter({ client: { url: dbUrl }, migrationDir: path.resolve(dirname, 'migrations-sqlite') })

if (!process.env.PAYLOAD_SECRET) {
  throw new Error('Falta PAYLOAD_SECRET en las variables de entorno (ver .env.example).')
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  admin: {
    user: Users.slug,
    theme: 'light',
    meta: { titleSuffix: ' · Panel Silvestra', icons: [{ rel: 'icon', url: '/favicon.svg', type: 'image/svg+xml' }] },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      graphics: {
        Logo: '/components/admin/Marca#Logo',
        Icon: '/components/admin/Marca#Icono',
      },
      beforeDashboard: ['/components/admin/Resumen#Resumen'],
    },
    dateFormat: 'd MMM yyyy, HH:mm',
  },
  i18n: { supportedLanguages: { es }, fallbackLanguage: 'es' },
  collections: [Piezas, Colecciones, Categorias, Diario, Paginas, Media, Pedidos, Suscriptores, Users],
  globals: [Inicio, Sobre, Ajustes],
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [...defaultFeatures, BlocksFeature({ blocks: [ParFotos] })],
  }),
  secret: process.env.PAYLOAD_SECRET,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db,
  sharp,
  plugins: [
    importExportPlugin({ collections: [{ slug: 'suscriptores' }, { slug: 'pedidos' }] }),
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true, exports: true, imports: true },
      // Las fotos van directo del navegador a Vercel Blob: evita el límite de 4.5 MB por petición de Vercel.
      clientUploads: true,
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
})
