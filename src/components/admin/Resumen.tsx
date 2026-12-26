import config from '@payload-config'
import { getPayload } from 'payload'

const fmt = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
const fecha = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
const ESTADO: Record<string, string> = {
  pendiente: 'Esperando pago',
  oxxo: 'OXXO pendiente',
  pagado: 'Pagado',
  expirado: 'Expirado',
  cancelado: 'Cancelado',
  revisar: 'Revisar',
}

/** Tablero que aparece al entrar al panel. */
export async function Resumen() {
  const payload = await getPayload({ config })
  const hace30 = new Date(Date.now() - 30 * 864e5).toISOString()
  const n = async (collection: 'piezas' | 'pedidos' | 'suscriptores' | 'diario', where: object) =>
    (await payload.count({ collection, where: where as never })).totalDocs

  const [venta, encargo, vendidas, borradores, porEnviar, revisar, subs, subs30, entradas, pedidos] = await Promise.all([
    n('piezas', { estado: { in: ['unica', 'disponible'] }, _status: { equals: 'published' } }),
    n('piezas', { estado: { equals: 'encargo' }, _status: { equals: 'published' } }),
    n('piezas', { estado: { equals: 'vendida' } }),
    n('piezas', { _status: { equals: 'draft' } }),
    n('pedidos', { and: [{ estado: { equals: 'pagado' } }, { envio: { equals: 'por-preparar' } }] }),
    n('pedidos', { estado: { equals: 'revisar' } }),
    n('suscriptores', {}),
    n('suscriptores', { createdAt: { greater_than: hace30 } }),
    n('diario', { _status: { equals: 'published' } }),
    payload.find({ collection: 'pedidos', limit: 5, sort: '-createdAt', depth: 0 }),
  ])

  const pagos = process.env.STRIPE_SECRET_KEY
    ? process.env.STRIPE_SECRET_KEY.startsWith('sk_live') || process.env.STRIPE_SECRET_KEY.startsWith('rk_live')
      ? process.env.PAGOS_REALES === 'si'
        ? 'Cobros reales activos'
        : 'Llave real detectada, pero los cobros reales están bloqueados'
      : 'Modo de prueba (no se cobra dinero real)'
    : 'Pago en línea sin configurar: solo WhatsApp'

  const tiles: [string, number, string, string?][] = [
    ['A la venta', venta, '/admin/collections/piezas?where[estado][in][0]=unica&where[estado][in][1]=disponible'],
    ['Por encargo', encargo, '/admin/collections/piezas?where[estado][equals]=encargo'],
    ['En el archivo (vendidas)', vendidas, '/admin/collections/piezas?where[estado][equals]=vendida'],
    ['Borradores sin publicar', borradores, '/admin/collections/piezas?where[_status][equals]=draft'],
    ['Pedidos por enviar', porEnviar, '/admin/collections/pedidos?where[envio][equals]=por-preparar&where[estado][equals]=pagado', porEnviar ? 'alerta' : undefined],
    ['Suscriptores', subs, '/admin/collections/suscriptores', `${subs30} en los últimos 30 días`],
    ['Entradas del diario', entradas, '/admin/collections/diario'],
  ]

  return (
    <section className="silv-resumen" aria-labelledby="silv-resumen-t">
      <div className="silv-resumen-top">
        <div>
          <h2 id="silv-resumen-t">Hola. Esto es lo que pasa en la tienda.</h2>
          <p className="silv-pagos">{pagos}</p>
        </div>
        <div className="silv-acciones">
          <a className="silv-btn" href="/admin/collections/piezas/create">Agregar una pieza</a>
          <a className="silv-btn ol" href="/admin/collections/diario/create">Escribir en el diario</a>
          <a className="silv-btn ol" href="/" target="_blank" rel="noreferrer">Ver el sitio</a>
        </div>
      </div>

      {revisar > 0 && (
        <p className="silv-aviso">
          <a href="/admin/collections/pedidos?where[estado][equals]=revisar">
            {revisar === 1 ? 'Hay 1 pedido' : `Hay ${revisar} pedidos`} pagado(s) de una pieza que ya estaba vendida. Revisa y reembolsa desde Stripe.
          </a>
        </p>
      )}

      <ul className="silv-tiles">
        {tiles.map(([label, num, href, extra]) => (
          <li key={label} className={extra === 'alerta' ? 'alerta' : ''}>
            <a href={href}>
              <span className="num">{num}</span>
              <span className="lbl">{label}</span>
              {extra && extra !== 'alerta' && <span className="ext">{extra}</span>}
            </a>
          </li>
        ))}
      </ul>

      <div className="silv-pedidos">
        <h3>Pedidos recientes</h3>
        {pedidos.docs.length ? (
          <table>
            <thead>
              <tr><th>Pieza</th><th>Pago</th><th>Monto</th><th>Envío</th><th>Fecha</th></tr>
            </thead>
            <tbody>
              {pedidos.docs.map((p) => (
                <tr key={p.id}>
                  <td><a href={`/admin/collections/pedidos/${p.id}`}>{p.piezaNombre}</a>{p.modoPrueba ? <span className="prueba">prueba</span> : null}</td>
                  <td>{ESTADO[p.estado] || p.estado}</td>
                  <td>{typeof p.monto === 'number' ? fmt.format(p.monto) : '—'}</td>
                  <td>{p.estado === 'pagado' ? ({ 'por-preparar': 'Por preparar', enviado: 'Enviado', entregado: 'Entregado' } as Record<string, string>)[p.envio || 'por-preparar'] : '—'}</td>
                  <td>{fecha.format(new Date(p.createdAt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="vacio">Todavía no hay pedidos. Cuando alguien pague una pieza en línea, aparecerá aquí.</p>
        )}
      </div>
    </section>
  )
}
