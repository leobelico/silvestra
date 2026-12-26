import { notFound } from 'next/navigation'

/** Cualquier dirección que no existe muestra la página 404 con el diseño del sitio. */
export default function Resto() {
  notFound()
}
