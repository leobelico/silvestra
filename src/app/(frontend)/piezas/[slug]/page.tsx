import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Img } from '@/components/Img'
import { PieceGallery } from '@/components/PieceGallery'
import { EvenGallery } from '@/components/Pieces'
import { hayTexto, RichText } from '@/components/RichText'
import { apartadas, getAjustes, getPieza, getPiezas } from '@/lib/data'
import { absUrl, ESTADO_TXT, fotos, imgProps, nombreCategoria, precio, siteUrl, slugCategoria, waLink } from '@/lib/format'
import { pagosActivos } from '@/lib/stripe'
import type { Diario } from '@/payload-types'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ aviso?: string }> }

const AVISOS: Record<string, string> = {
  apartada: 'Alguien está pagando esta pieza en este momento. Si no completa el pago, vuelve a estar disponible en unos minutos.',
  'no-disponible': 'Esta pieza ya no está disponible para pago en línea.',
  'sin-pagos': 'El pago en línea todavía no está activo. Escríbenos por WhatsApp para comprarla.',
  'sin-precio': 'Esta pieza aún no tiene precio confirmado. Escríbenos por WhatsApp.',
  cancelado: 'Cancelaste el pago, no se hizo ningún cargo. La pieza vuelve a estar disponible.',
  error: 'No pudimos iniciar el pago. Intenta de nuevo o escríbenos por WhatsApp.',
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPieza((await params).slug)
  if (!p) return {}
  const f = fotos(p)[0]
  return {
    title: p.nombre,
    description: p.resumen || `${p.nombre}. ${p.materiales || ''}`.trim(),
    alternates: { canonical: `/piezas/${p.slug}` },
    openGraph: { images: f ? [{ url: absUrl(f.sizes?.grande?.url || f.url)!, alt: f.alt }] : undefined },
  }
}

export default async function PiezaPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { aviso } = await searchParams
  const p = await getPieza(slug)
  if (!p) notFound()
  const [a, relBase, enPago] = await Promise.all([getAjustes(), getPiezas({ limit: 40 }), apartadas(p.id)])
  const t = a.tienda || {}
  const wa = a.contacto?.whatsapp
  const st = p.estado
  const fs = fotos(p)
  const cat = nombreCategoria(p)
  const existencias = st === 'unica' ? 1 : p.existencias ?? 0
  const enLinea = pagosActivos() && (st === 'unica' || st === 'disponible') && typeof p.precio === 'number' && p.precio > 0 && p.pagoEnLinea !== false && existencias > 0
  const ocupada = enLinea && enPago >= existencias
  const msgCompra = `Hola, me interesa la pieza "${p.nombre}" de Silvestra Joyería.`
  const msgEncargo = `Hola, quiero pedir por encargo la pieza "${p.nombre}" de Silvestra Joyería.`
  const rel = relBase.filter((x) => x.id !== p.id && nombreCategoria(x) === cat).concat(relBase.filter((x) => nombreCategoria(x) !== cat)).slice(0, 3)
  const dia = typeof p.entradaDiario === 'object' && p.entradaDiario && (p.entradaDiario as Diario)._status === 'published' ? (p.entradaDiario as Diario) : null

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nombre,
    description: p.resumen || undefined,
    image: fs.map((f) => absUrl(f.sizes?.grande?.url || f.url)),
    material: p.materiales || undefined,
    category: cat || undefined,
    brand: { '@type': 'Brand', name: 'Silvestra Joyería' },
    url: `${siteUrl()}/piezas/${p.slug}`,
    ...(typeof p.precio === 'number' && p.precio > 0
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'MXN',
            price: p.precio,
            availability: `https://schema.org/${st === 'vendida' ? 'SoldOut' : st === 'encargo' ? 'MadeToOrder' : 'InStock'}`,
            itemCondition: 'https://schema.org/NewCondition',
          },
        }
      : {}),
  }

  return (
    <>
      <div className="g">
        <div className="w">
          <p className="crumbs">
            <Link href="/piezas-unicas">Catálogo</Link> / {cat && <><Link href={`/piezas-unicas?categoria=${slugCategoria(p)}`}>{cat}</Link> / </>}
            {p.nombre}
          </p>
          <div className="ficha">
            <PieceGallery fotos={fs.map((f) => imgProps(f)!).filter(Boolean)} nombre={p.nombre} />
            <div>
              <div className="art">
                <h1>{p.nombre}</h1>
                {p.nombreCientifico && <p className="lat">{p.nombreCientifico}</p>}
                {p.resumen && <p className="concept">{p.resumen}</p>}
                {hayTexto(p.descripcion) && <RichText data={p.descripcion} />}
              </div>

              <div className="buy" aria-label="Información de compra">
                <div className="row">
                  <span className="price">{st === 'vendida' ? 'Vendida' : precio(p.precio)}</span>
                  <span className={`st ${st}`}>{ESTADO_TXT[st]}</span>
                </div>
                {aviso && AVISOS[aviso] && <p className="aviso" role="status">{AVISOS[aviso]}</p>}

                {st === 'vendida' ? (
                  <>
                    <div className="sold">{t.notaVendida}</div>
                    <div className="acts">
                      <Link className="btn ol" href="/piezas-unicas?mostrar=disponibles">Ver piezas disponibles</Link>
                      <a className="btn ol" href={waLink(wa, `Hola, vi la pieza "${p.nombre}" en el archivo de Silvestra. ¿Hacen algo similar o por encargo?`)}>Preguntar por algo similar</a>
                    </div>
                  </>
                ) : st === 'encargo' ? (
                  <>
                    <div className="acts">
                      <a className="btn" href={waLink(wa, msgEncargo)}>Solicitar por encargo</a>
                      <a className="btn ol" href={waLink(wa, msgCompra)}>Hacer una pregunta</a>
                    </div>
                    <p className="note" style={{ margin: 0 }}>Se elabora a pedido. Tiempo de elaboración: {p.tiempoEncargo || 'por confirmar'}.</p>
                  </>
                ) : (
                  <>
                    <div className="acts">
                      {enLinea ? (
                        <form action="/tienda/checkout" method="post">
                          <input type="hidden" name="pieza" value={p.id} />
                          <input type="hidden" name="volver" value={`/piezas/${p.slug}`} />
                          <button className="btn" type="submit" disabled={ocupada} aria-describedby={ocupada ? 'ocupada' : undefined}>Comprar en línea</button>
                        </form>
                      ) : null}
                      <a className={enLinea ? 'btn ol' : 'btn'} href={waLink(wa, msgCompra)}>Comprar por WhatsApp</a>
                      {!enLinea && <a className="btn ol" href={waLink(wa, msgCompra)}>Hacer una pregunta</a>}
                    </div>
                    {ocupada && <p className="note" id="ocupada" style={{ margin: '0 0 6px' }}>{AVISOS.apartada}</p>}
                    {st === 'unica' && t.notaUnica && <p className="note" style={{ margin: 0 }}>{t.notaUnica}</p>}
                    {enLinea && <p className="note" style={{ margin: '6px 0 0' }}>Pago seguro con tarjeta u OXXO a través de Stripe.</p>}
                  </>
                )}

                <dl className="det">
                  {p.materiales && (<><dt>Materiales</dt><dd>{p.materiales}</dd></>)}
                  <dt>Medidas</dt><dd>{p.medidas || 'Por confirmar'}</dd>
                  <dt>Disponibilidad</dt><dd>{ESTADO_TXT[st]}</dd>
                  {t.envio && (<><dt>Envío</dt><dd>{t.envio}</dd></>)}
                </dl>
                {st !== 'vendida' && t.pasos && t.pasos.length > 0 && (
                  <div className="how">
                    Cómo comprar
                    <ol>{t.pasos.map((x) => <li key={x.id}>{x.texto}</li>)}</ol>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {dia && (
        <section className="sec butter g" style={{ paddingBlock: 'clamp(40px,5vw,72px)' }}>
          <div className="w dfeat" style={{ margin: 0 }}>
            <Link href={`/diario/${dia.slug}`}><Img media={dia.imagen} alt={dia.titulo} sizes="(max-width: 860px) 100vw, 58vw" /></Link>
            <div>
              <span className="kick">Del diario</span>
              <h2 className="h2" style={{ margin: '8px 0 12px' }}>{dia.titulo}</h2>
              {dia.extracto && <p style={{ margin: '0 0 20px' }}>{dia.extracto}</p>}
              <Link className="lnk" href={`/diario/${dia.slug}`}>Leer la historia de esta pieza</Link>
            </div>
          </div>
        </section>
      )}

      {rel.length > 0 && (
        <section className="sec g">
          <div className="w">
            <div className="sec-h"><h2 className="h2">También te puede interesar</h2></div>
            <EvenGallery list={rel} />
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  )
}
