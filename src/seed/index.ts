/**
 * Carga el contenido del boceto aprobado en el panel (una sola vez).
 * Uso: npm run seed
 * Las fotos son COPIAS optimizadas (src/seed/img); los originales no se tocan.
 * Para cargarlo en producción: pon en .env la DATABASE_URL de Neon y el BLOB_READ_WRITE_TOKEN, y ejecuta npm run seed.
 */
import config from '@payload-config'
import crypto from 'crypto'
import path from 'path'
import { getPayload } from 'payload'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const IMG = path.resolve(dirname, 'img')

const txt = (text: string) => ({ type: 'text', text, version: 1, format: 0, detail: 0, mode: 'normal', style: '' })
const para = (text: string) => ({ type: 'paragraph', version: 1, children: [txt(text)], direction: 'ltr', format: '', indent: 0, textFormat: 0 })
const root = (children: object[]) => ({ root: { type: 'root', version: 1, children, direction: 'ltr', format: '', indent: 0 } })
const par = (a: number, b: number, pie?: string) => ({
  type: 'block',
  version: 2,
  format: '',
  fields: { id: crypto.randomBytes(12).toString('hex'), blockName: '', blockType: 'parFotos', izquierda: a, derecha: b, ...(pie ? { pie } : {}) },
})

const ALT: Record<string, string> = {
  'arracadas-1': 'Arracadas irregulares de plata 950 con flores silvestres amarillas encapsuladas',
  'arracadas-2': 'Arracadas de flor silvestre, otra vista',
  'cactus-1': 'Gargantilla rígida de plata 950 con flor de cactus encapsulada en resina',
  'cactus-2': 'Gargantilla con flor de cactus, detalle',
  perla: 'Collar rígido de flor entrelazada en plata 950 con perla cultivada',
  broches: 'Broches de plata 950: escarabajo con malaquita y babosa con ágata de fuego',
  conejito: 'Anillo escultórico de conejito en plata 950',
  'orquidea-1': 'Aretes de orquídea natural preservada en gancho de plata 950',
  'orquidea-2': 'Aretes de orquídea, otra vista',
  'cuarzo-1': 'Collar de cuentas de cuarzo rosa con flor central de plata 950',
  'collares-puestos': 'Collares de cuentas con flor central de plata 950, puestos',
  amapolas: 'Aretes escultóricos de amapolas en plata 950',
  alas: 'Aretes escultóricos de alas en plata 950',
  'orquidea-resina': 'Textura macro de una orquídea preservada en resina',
  'orquidea-resina-2': 'Pétalo de orquídea preservado en resina, detalle macro',
  'orquidea-blanca': 'Orquídea blanca preservada, detalle macro',
  'petalos-blancos': 'Pétalos blancos preservados',
  'proc-cactus-maceta': 'Cactus Echinocereus en maceta con su flor',
  'proc-cactus-bandeja': 'Flores de cactus sobre una bandeja de trabajo',
  'cactus-flor': 'Flor de cactus abierta, detalle',
  'proc-heterotheca': 'Flores silvestres Heterotheca inuloides recolectadas',
  'proc-secado': 'Flores en proceso de secado',
  'proc-engaste': 'Engaste en bisel de una flor encapsulada',
  'proc-mesa': 'Mesa de trabajo del taller con pruebas',
  lisianthus: 'Flor de lisianthus, detalle macro',
  'lisianthus-2': 'Pétalos de lisianthus, detalle',
  crisantemo: 'Crisantemo, detalle macro',
  escarabajos: 'Gabinete de escarabajos',
  conchas: 'Conchas marinas, detalle',
}

async function main() {
  // En Vercel solo corre si se activa a propósito con SEED_CONTENIDO=si (una vez).
  if (process.env.VERCEL && process.env.SEED_CONTENIDO !== 'si') {
    console.log('Carga de contenido omitida (SEED_CONTENIDO no es si).')
    process.exit(0)
  }
  const payload = await getPayload({ config })
  if ((await payload.count({ collection: 'piezas' })).totalDocs > 0) {
    payload.logger.info('Ya hay piezas en la base de datos: no se carga nada para no duplicar.')
    process.exit(0)
  }

  const media: Record<string, number> = {}
  for (const [name, alt] of Object.entries(ALT)) {
    const doc = await payload.create({ collection: 'media', data: { alt }, filePath: path.join(IMG, `${name}.jpg`) })
    media[name] = doc.id
    payload.logger.info(`foto ${name}`)
  }

  const cat: Record<string, number> = {}
  for (const [i, n] of ['Aretes', 'Collares', 'Broches', 'Anillos'].entries()) {
    cat[n] = (await payload.create({ collection: 'categorias', data: { nombre: n, orden: i } })).id
  }

  await payload.create({
    collection: 'colecciones',
    data: {
      nombre: 'Primera colección',
      estado: 'preparacion',
      lanzamiento: 'Primavera 2027',
      descripcion:
        'Inspirada en orquídeas exóticas. Seis collares únicos con un dije grande de orquídea en plata 950 modelada a mano con la técnica japonesa mitsuro hikime, montados en lazos de seda teñidos con tintes naturales. Además, piezas inspiradas en orquídeas diseccionadas: collares, anillos y aretes.',
    },
  })

  type P = { n: string; t: string; lat?: string; m: string; i: string[]; st: 'unica' | 'disponible' | 'encargo' | 'vendida'; d: string; dest?: boolean }
  const P: P[] = [
    { n: 'Arracadas de flor silvestre', t: 'Aretes', lat: 'Heterotheca inuloides', m: 'Plata 950, flor silvestre preservada, resina', i: ['arracadas-1', 'arracadas-2'], st: 'unica', dest: true, d: 'Arracadas irregulares de plata 950, con flores silvestres Heterotheca inuloides preservadas, encapsuladas en resina y engastadas con técnica de bisel.' },
    { n: 'Gargantilla con flor de cactus', t: 'Collares', lat: 'Echinocereus rigidissimus var. rubrispinus', m: 'Plata 950, flor de cactus preservada, resina', i: ['cactus-1', 'cactus-2'], st: 'vendida', dest: true, d: 'Gargantilla rígida de plata 950, con flor de cactus Echinocereus rigidissimus var. rubrispinus preservada y encapsulada en resina.' },
    { n: 'Collar de flor entrelazada', t: 'Collares', m: 'Plata 950, perla cultivada', i: ['perla'], st: 'unica', dest: true, d: 'Collar rígido de flor entrelazada, plata 950 y perla cultivada al centro.' },
    { n: 'Broche Escarabajo', t: 'Broches', m: 'Plata 950, malaquita', i: ['broches'], st: 'unica', dest: true, d: 'Broche Escarabajo, plata 950 y malaquita.' },
    { n: 'Anillo de conejito', t: 'Anillos', m: 'Plata 950', i: ['conejito'], st: 'encargo', dest: true, d: 'Anillo escultórico de conejito, plata 950.' },
    { n: 'Aretes de orquídea', t: 'Aretes', lat: 'Orquídea natural preservada', m: 'Plata 950, orquídea preservada, resina', i: ['orquidea-1', 'orquidea-2'], st: 'disponible', d: 'Aretes de orquídeas naturales preservadas y encapsuladas, montadas en gancho de plata 950.' },
    { n: 'Collar de cuarzo rosa', t: 'Collares', m: 'Cuarzo rosa, plata 950', i: ['cuarzo-1', 'collares-puestos'], st: 'disponible', d: 'Collar de cuentas de cuarzo rosa tipo barril con flor central de plata 950.' },
    { n: 'Aretes de amapolas', t: 'Aretes', m: 'Plata 950', i: ['amapolas'], st: 'unica', d: 'Aretes escultóricos de amapolas, plata 950.' },
    { n: 'Broche Babosa', t: 'Broches', m: 'Plata 950, ágata de fuego', i: ['broches'], st: 'encargo', d: 'Broche Babosa, plata 950 y ágata de fuego.' },
    { n: 'Aretes de alas', t: 'Aretes', m: 'Plata 950', i: ['alas'], st: 'unica', d: 'Aretes escultóricos de alas, plata 950.' },
    { n: 'Collar de malaquita', t: 'Collares', m: 'Malaquita, plata 950', i: ['collares-puestos'], st: 'vendida', d: 'Collar de cuentas de malaquita con flor central de plata 950.' },
  ]
  const piezas: Record<string, number> = {}
  for (const [k, p] of P.entries()) {
    const doc = await payload.create({
      collection: 'piezas',
      draft: false,
      data: {
        _status: 'published',
        nombre: p.n,
        nombreCientifico: p.lat,
        categoria: cat[p.t],
        materiales: p.m,
        fotos: p.i.map((x) => media[x]),
        estado: p.st,
        existencias: p.st === 'disponible' ? 1 : p.st === 'vendida' ? 0 : 1,
        resumen: p.d,
        destacada: Boolean(p.dest),
        orden: k,
      },
    })
    piezas[p.n] = doc.id
  }

  const PEND = '[PENDIENTE: texto de la entrada]'
  const D = [
    { titulo: 'La flor de cactus', categoria: 'Historias de piezas', formato: 'entrada', img: 'proc-cactus-maceta', extracto: 'De la maceta a la gargantilla de plata 950: cómo se preservó una flor de Echinocereus rigidissimus.', par: ['proc-cactus-bandeja', 'cactus-flor'], pie: 'Gargantilla rígida de plata 950, con flor de cactus Echinocereus rigidissimus var. rubrispinus preservada y encapsulada en resina.', pieza: 'Gargantilla con flor de cactus' },
    { titulo: 'Flores silvestres en bisel', categoria: 'Experimentación y procesos', formato: 'entrada', img: 'proc-heterotheca', extracto: 'Heterotheca inuloides recolectada, secada, encapsulada y engastada con técnica de bisel.', par: ['proc-secado', 'proc-engaste'], pie: 'Arracadas irregulares de plata 950, con flores silvestres Heterotheca inuloides preservadas, encapsuladas en resina y engastadas con técnica de bisel.', pieza: 'Arracadas de flor silvestre' },
    { titulo: '“La plata aporta estructura, permanencia y memoria.”', categoria: 'Materiales y naturaleza', formato: 'nota', extracto: 'Sobre el lenguaje material de Silvestra.' },
    { titulo: 'Bitácora de la primera colección, entrada 1', categoria: 'Bitácoras de colección', formato: 'bitacora', img: 'proc-mesa', extracto: '[PENDIENTE: primera entrada de la bitácora]', par: ['proc-mesa', 'petalos-blancos'] },
    { titulo: 'Mirar un lisianthus de cerca', categoria: 'Inspiraciones botánicas', formato: 'entrada', img: 'lisianthus', extracto: '[PENDIENTE: extracto]', par: ['lisianthus-2', 'crisantemo'] },
    { titulo: 'Gabinete de escarabajos', categoria: 'Inspiraciones botánicas', formato: 'entrada', img: 'escarabajos', extracto: '[PENDIENTE: extracto]', par: ['escarabajos', 'conchas'] },
  ] as const
  const dias: Record<string, number> = {}
  for (const [k, d] of D.entries()) {
    const fecha = new Date(Date.UTC(2026, 11, 20 - k)).toISOString()
    const doc = await payload.create({
      collection: 'diario',
      draft: false,
      data: {
        _status: 'published',
        titulo: d.titulo,
        categoria: d.categoria,
        formato: d.formato,
        extracto: d.extracto,
        fecha,
        ...('img' in d ? { imagen: media[d.img] } : {}),
        ...('par' in d ? { cuerpo: root([para(PEND), par(media[d.par[0]], media[d.par[1]]), para(PEND)]) as never } : {}),
        ...('pie' in d ? { pieRelacionado: d.pie } : {}),
        ...('pieza' in d ? { piezaRelacionada: piezas[d.pieza] } : {}),
      },
    })
    if ('pieza' in d) dias[d.pieza] = doc.id
  }
  for (const [nombre, id] of Object.entries(dias)) {
    await payload.update({ collection: 'piezas', id: piezas[nombre], draft: false, data: { entradaDiario: id } })
  }

  await payload.updateGlobal({
    slug: 'inicio',
    data: { hero: { imagen: media['orquidea-resina'] }, sobre: { imagen: media['orquidea-resina-2'] } } as never,
  })
  await payload.updateGlobal({
    slug: 'sobre',
    data: {
      imagen: media['orquidea-blanca'],
      valores: [
        { titulo: 'Curiosidad', texto: 'Observamos la naturaleza con asombro y dejamos espacio para lo inesperado. Nos interesa descubrir nuevas formas, materiales, texturas y posibilidades.' },
        { titulo: 'Experimentación', texto: 'Exploramos sin miedo a salir de lo convencional. Combinamos técnicas, materiales y procesos para encontrar nuevas maneras de transformar lo que nos rodea.' },
        { titulo: 'Respeto por lo natural', texto: 'La observamos, la preservamos y trabajamos a partir de sus propias formas, tiempos e imperfecciones.' },
        { titulo: 'Expresión artística', texto: 'Entendemos la joyería como un medio de exploración y expresión. Creamos piezas para provocar, evocar y contar historias, además de adornar.' },
      ],
    },
  })
  await payload.updateGlobal({
    slug: 'ajustes',
    data: {
      tienda: {
        pasos: [
          { texto: 'Compra en línea con tarjeta u OXXO, o escríbenos por WhatsApp con el nombre de la pieza.' },
          { texto: 'Confirmamos tu pedido y los datos de envío.' },
          { texto: 'Preparamos tu pieza y te enviamos la guía.' },
        ],
      },
      catalogo: { lamina: media['petalos-blancos'] },
      seo: { imagen: media['orquidea-resina'] },
    } as never,
  })

  for (const titulo of ['Envíos y devoluciones', 'Cuidado de las piezas', 'Aviso de privacidad']) {
    await payload.create({ collection: 'paginas', data: { titulo, contenido: root([para(`[PENDIENTE: contenido de "${titulo}"]`)]) as never } })
  }

  // Cuenta de prueba solo en la base local; en producción la primera usuaria se crea en /admin.
  if (!process.env.DATABASE_URL?.startsWith('postgres') && (await payload.count({ collection: 'users' })).totalDocs === 0) {
    const password = crypto.randomBytes(9).toString('base64url')
    await payload.create({ collection: 'users', data: { email: 'prueba@silvestra.local', password, nombre: 'Cuenta de prueba' } })
    payload.logger.info(`Usuaria de prueba: prueba@silvestra.local / ${password}`)
  }
  payload.logger.info('Listo.')
  process.exit(0)
}

try {
  await main()
} catch (e) {
  console.error(e)
  process.exit(1)
}
