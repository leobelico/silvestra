'use client'

import { useState, type FormEvent } from 'react'

export function NewsletterForm({ gracias }: { gracias: string }) {
  const [msg, setMsg] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') || '').trim()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) {
      setMsg('Escribe un correo válido, por ejemplo nombre@correo.com.')
      return
    }
    setEnviando(true)
    try {
      const r = await fetch('/tienda/suscribir', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, sitio: f.get('sitio'), origen: location.pathname }),
      })
      const j = await r.json()
      setMsg(j.ok ? gracias : j.error || 'No se pudo guardar tu correo. Intenta de nuevo en un momento.')
      if (j.ok) (e.target as HTMLFormElement).reset()
    } catch {
      setMsg('No se pudo guardar tu correo. Revisa tu conexión e intenta de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="news-email">Tu correo electrónico</label>
      <input id="news-email" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" required />
      <span className="hp" aria-hidden="true">
        <label htmlFor="news-sitio">No llenar</label>
        <input id="news-sitio" name="sitio" type="text" tabIndex={-1} autoComplete="off" />
      </span>
      <button className="btn lt" type="submit" disabled={enviando}>
        {enviando ? 'Guardando…' : 'Suscribirme'}
      </button>
      <output aria-live="polite">{msg}</output>
    </form>
  )
}
