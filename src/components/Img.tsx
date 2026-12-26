import type { Media } from '@/payload-types'

type Props = {
  media?: Media | number | null
  alt?: string
  sizes?: string
  className?: string
  priority?: boolean
  id?: string
}

/** Imagen responsiva a partir de las copias que genera el panel (el original no se toca). */
export function Img({ media, alt, sizes = '(max-width: 700px) 100vw, 50vw', className, priority, id }: Props) {
  if (!media || typeof media !== 'object' || !media.url) return null
  const s = media.sizes || {}
  const set = [s.mini, s.tarjeta, s.grande]
    .filter((x): x is { url: string; width: number } => Boolean(x?.url && x?.width))
    .map((x) => `${x.url} ${x.width}w`)
  if (media.width && !set.length) set.push(`${media.url} ${media.width}w`)
  const src = s.tarjeta?.url || media.url
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      id={id}
      className={className}
      src={src}
      srcSet={set.length ? set.join(', ') : undefined}
      sizes={set.length ? sizes : undefined}
      alt={alt ?? media.alt ?? ''}
      width={media.width || undefined}
      height={media.height || undefined}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      style={media.focalX != null && media.focalY != null ? { objectPosition: `${media.focalX}% ${media.focalY}%` } : undefined}
    />
  )
}
