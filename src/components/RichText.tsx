import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { RichText as Lexical, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { Media } from '@/payload-types'
import { Img } from './Img'

type ParFotos = { izquierda?: Media | number; derecha?: Media | number; pie?: string }

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }: { node: unknown }) => {
    const m = (node as unknown as { value?: Media }).value
    return m && typeof m === 'object' ? <Img media={m} sizes="(max-width: 800px) 100vw, 760px" /> : null
  },
  blocks: {
    parFotos: ({ node }: { node: unknown }) => {
      const f = (node as unknown as { fields: ParFotos }).fields
      return (
        <>
          <div className="pair">
            <Img media={f.izquierda as Media} sizes="(max-width: 800px) 50vw, 380px" />
            <Img media={f.derecha as Media} sizes="(max-width: 800px) 50vw, 380px" />
          </div>
          {f.pie && <p className="figc">{f.pie}</p>}
        </>
      )
    },
  },
})

export function RichText({ data, className = 'rt' }: { data?: unknown; className?: string }) {
  if (!data || typeof data !== 'object' || !('root' in data)) return null
  return <Lexical data={data as SerializedEditorState} converters={converters} className={className} disableContainer={false} />
}

/** ¿El texto enriquecido tiene contenido real? */
export const hayTexto = (data: unknown) => {
  const root = (data as { root?: { children?: { children?: { text?: string }[]; type?: string }[] } })?.root
  return Boolean(root?.children?.some((c) => c.type !== 'paragraph' || c.children?.some((t) => t.text?.trim())))
}
