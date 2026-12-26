import Link from 'next/link'
import { getAjustes, getPaginasPie } from '@/lib/data'
import { Logo } from './Logo'
import { NewsletterForm } from './Newsletter'

export async function Footer() {
  const [a, paginas] = await Promise.all([getAjustes(), getPaginasPie()])
  const c = a.contacto || {}
  const pie = a.pie || {}
  const wa = (c.whatsapp || '').replace(/\D/g, '')
  const waTxt = wa.length === 12 ? `${wa.slice(2, 5)} ${wa.slice(5, 8)} ${wa.slice(8)}` : wa
  return (
    <>
      <section className="news dark g sec" id="suscripcion" aria-labelledby="news-t">
        <div className="w">
          <div>
            <h2 className="h2" id="news-t">{pie.suscripcionTitulo}</h2>
            <p className="mut" style={{ margin: '14px 0 0', maxWidth: '46ch' }}>{pie.suscripcionTexto}</p>
          </div>
          <NewsletterForm gracias={pie.suscripcionGracias || 'Listo, ya estás en la lista.'} />
        </div>
      </section>

      <footer className="foot g" id="contacto">
        <div className="w">
          <div className="brand">
            <Logo />
            <p className="note" style={{ margin: '16px 0 0', maxWidth: '30ch', color: '#CDB9C4' }}>{pie.descripcion}</p>
          </div>
          <div>
            <h3>Contacto</h3>
            <ul>
              {wa && <li><a href={`https://wa.me/${wa}`}>WhatsApp {waTxt}</a></li>}
              {c.email && <li><a href={`mailto:${c.email}`}>{c.email}</a></li>}
              {c.instagram && <li><a href={`https://instagram.com/${c.instagram}`}>Instagram @{c.instagram}</a></li>}
            </ul>
          </div>
          <div>
            <h3>Ubicación</h3>
            <ul>
              {c.ubicacion && <li>{c.ubicacion}</li>}
              {c.notaTaller && <li className="note" style={{ color: '#CDB9C4' }}>{c.notaTaller}</li>}
            </ul>
          </div>
          <div>
            <h3>Ayuda</h3>
            <ul>
              {paginas.map((p) => (
                <li key={p.id}><Link href={`/ayuda/${p.slug}`}>{p.titulo}</Link></li>
              ))}
            </ul>
          </div>
          <div className="legal">
            <span>© {new Date().getFullYear()} Silvestra Joyería</span>
            <span>Hecho en Querétaro, México</span>
          </div>
        </div>
      </footer>
    </>
  )
}
