import { Children, isValidElement, useMemo } from 'react'
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useLang } from '@/i18n/lang'
import { versionedAsset } from '@/lib/assets'

/** Flatten React children to plain text (footnote refs render as `<sup>N</sup>`). */
function collectText(nodes: ReactNode): string {
  let out = ''
  for (const child of Children.toArray(nodes)) {
    if (typeof child === 'string' || typeof child === 'number') out += String(child)
    else if (isValidElement<{ children?: ReactNode }>(child)) {
      out += collectText(child.props.children)
    }
  }
  return out
}

export type TocHeading = { id: string; text: string }

/** Optional per-chapter kicker, set in the markdown as a comment directly above
 *  the heading: `<!-- k:#C9F24B|PART 01 · SOUTHEAST ASIA -->`. When present it
 *  replaces the auto-generated chapter label. */
export type Kicker = { label: string; color: string }

export function extractKickers(markdown: string): Map<string, Kicker> {
  const kickers = new Map<string, Kicker>()
  const lines = markdown.split('\n')
  for (let i = 0; i < lines.length - 1; i++) {
    const m = lines[i].match(/^\s*<!--\s*k:([^|]+?)\|([\s\S]+?)\s*-->\s*$/)
    if (!m) continue
    const heading = lines[i + 1].match(/^##\s+(.+)$/)
    if (heading) kickers.set(heading[1].trim(), { color: m[1].trim(), label: m[2].trim() })
  }
  return kickers
}

/** Slugify a `##` heading for anchor ids (TOC scrollspy). Keeps Unicode
 *  letters (incl. CJK) so Chinese headings get valid, unique ids. */
export function headingSlug(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
}

/** Extract `##` headings from markdown for the TOC rail. */
export function extractHeadings(markdown: string): TocHeading[] {
  return markdown
    .split('\n')
    .filter((l) => l.startsWith('## '))
    .map((l) => l.replace(/^##\s+/, '').trim())
    .filter(Boolean)
    .map((text) => ({ id: headingSlug(text), text }))
}

/** Classify a table cell as a gain or a decline so metrics tables can use
 *  semantic colour without hard-coding classes in the markdown. Only whole-cell
 *  change values qualify: a leading sign plus a number, or a short phrase such
 *  as "Turned profitable" / "扭亏". Levels such as "净利润 212.5 亿元" stay neutral. */
function tableCellTone(text: string): 'up' | 'down' | undefined {
  const t = text.trim()
  if (!t) return undefined
  if (/^[+＋]\s?[^\s]{0,6}\d/.test(t)) return 'up'
  if (/^[-−–]\s?[^\s]{0,6}\d/.test(t)) return 'down'
  if (/^(turned profitable|loss narrowed|扭亏|亏损收窄|盈利改善)/i.test(t)) return 'up'
  if (/^(turned to loss|net loss|转亏|净亏损|亏损扩大|下降|下滑)/i.test(t)) return 'down'
  return undefined
}

/** Remove dangling `[^n]` footnote refs (truncated previews lose the definitions). */
export function stripDanglingFootnoteRefs(markdown: string): string {
  const defined = new Set(
    [...markdown.matchAll(/^\[\^(\d+)\]:/gm)].map((m) => m[1]),
  )
  return markdown.replace(/\[\^(\d+)\]/g, (whole, n: string) =>
    defined.has(n) ? whole : '',
  )
}

type HNode = {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HNode[]
}

/** Wrap `<!-- horizon -->` … `<!-- /horizon -->` in a `<horizonbox>` element so a
 *  closing preview section can render as a bordered module. Done at the hast
 *  level so the markdown stays one parse — splitting it would reset gfm's
 *  footnote numbering and break the in-text callouts. */
function rehypeHorizon() {
  const isMarker = (n: HNode | undefined, close: boolean) =>
    n?.type === 'raw' &&
    new RegExp(`^<!--\\s*${close ? '\\/' : ''}horizon\\s*-->$`).test(
      String(n.value ?? '').trim(),
    )
  return (tree: { children?: HNode[] }) => {
    const kids = tree.children
    if (!kids) return
    const out: HNode[] = []
    for (let i = 0; i < kids.length; i++) {
      if (!isMarker(kids[i], false)) {
        out.push(kids[i])
        continue
      }
      const inner: HNode[] = []
      while (++i < kids.length && !isMarker(kids[i], true)) inner.push(kids[i])
      out.push({
        type: 'element',
        tagName: 'horizonbox',
        properties: {},
        children: inner,
      })
    }
    tree.children = out
  }
}

function HorizonBox({ children }: { children?: ReactNode }) {
  return <div className="cbb-horizon">{children}</div>
}

/* Scoped reader styles that Tailwind can't express (drop cap, footnote markers).
   Everything is namespaced under .cbb-reader and driven by the sheet's CSS vars
   so the paper-tone flip (cream / sepia / night) keeps working. */
const READER_CSS = `
.cbb-reader h2.cbb-h2 + p::first-letter {
  font-family: Fraunces, 'Noto Serif SC', serif;
  font-weight: 600;
  font-size: 3.3em;
  float: left;
  line-height: 0.82;
  padding: 6px 12px 0 0;
  border-bottom: 3px solid var(--dropcap-color, #C9F24B);
}
.cbb-reader sup {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.62em;
  letter-spacing: 0.04em;
  color: var(--sheet-muted);
  font-weight: 600;
}
.cbb-reader .cbb-horizon {
  margin: 3.5rem 0 0;
  padding: 1.6rem 1.75rem 0.35rem;
  border: 1px solid var(--sheet-line);
  border-radius: 3px;
  background: var(--sheet-2);
}
.cbb-reader .cbb-horizon h2 {
  margin-top: 0;
}
.cbb-reader .cbb-horizon h2 + p::first-letter {
  float: none;
  font-family: inherit;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  padding: 0;
  border-bottom: 0;
}
html.zh .cbb-reader h2.cbb-h2 + p::first-letter {
  float: none;
  font-family: inherit;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  padding: 0;
  border-bottom: 0;
}
`

/**
 * brief-detail.md S4 — markdown body rendered in the paper type system:
 * Newsreader body 19px/1.78 (reader-size var), Fraunces section headings with
 * pillar kickers + scrollspy ids, hairline GFM tables, pullquote blockquotes,
 * ◆◆◆ dividers, mono footnotes (gfm) styled as the SOURCES ledger.
 */
export default function ReaderMarkdown({
  content,
  headings,
}: {
  content: string
  headings: TocHeading[]
}) {
  const kickers = useMemo(() => extractKickers(content), [content])
  const kickerSeq = useMemo(
    () => headings.map((h) => kickers.get(h.text) ?? undefined),
    [headings, kickers],
  )
  // Footnote refs written back-to-back (e.g. `[^1][^7]`) get a separator that
  // follows the copy's language: `、` in Chinese, `,` in English.
  // We detect true adjacency from source offsets via `node.position`; a CSS
  // sibling combinator can't — text nodes are ignored, so it would wrongly
  // separate any two refs sharing a paragraph.
  const refContinuations = useMemo(() => {
    const offsets = new Set<number>()
    const re = /\[\^\d+\]/g
    let m: RegExpExecArray | null
    while ((m = re.exec(content)) !== null) {
      if (m.index > 0 && content[m.index - 1] === ']') offsets.add(m.index)
    }
    return offsets
  }, [content])
  const { lang } = useLang()
  const refSep = lang === 'zh' ? '、' : ','
  const components = useMemo<Components>(() => {
    const map: Components = {
      h2({ node, children, ...props }) {
        const text = String(
          Array.isArray(children) ? children.join('') : children ?? '',
        )
        // gfm footnote label → styled SOURCES heading
        const isFootnoteLabel =
          (node?.properties?.id as string | undefined) === 'footnote-label'
        if (isFootnoteLabel) {
          return (
            <h2 id="sources" className="cbb-h2-footnotes mb-6 mt-0">
              <span className="flex items-center gap-3">
                <span
                  className="font-mono text-[11px] font-medium uppercase tracking-[0.16em]"
                  style={{ color: 'var(--sheet-muted)' }}
                >
                  SOURCES · REFERENCES
                </span>
                <span
                  aria-hidden
                  className="h-px w-10"
                  style={{ backgroundColor: 'var(--sheet-line)' }}
                />
              </span>
            </h2>
          )
        }
        const idx = headings.findIndex((h) => h.text === text)
        const id = idx >= 0 ? headings[idx].id : headingSlug(text)
        const k = idx >= 0 ? kickerSeq[idx] : undefined
        // A kicker that repeats the heading text (e.g. THE TAKE / 本刊观点) is
        // redundant — hide the signpost and let the title speak for itself.
        const redundantKicker = !!k && k.label.trim().toLowerCase() === text.trim().toLowerCase()
        const showKicker =
          !!k && !redundantKicker && (idx <= 0 || kickerSeq[idx - 1]?.label !== k.label)
        return (
          <h2 id={id} className="cbb-h2 mb-7 mt-14 scroll-mt-28 first:mt-0" {...props}>
            {showKicker ? (
              <span className="mb-3 flex items-center gap-2.5">
                <span
                  className="font-mono text-[12.5px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: 'var(--sheet-ink)' }}
                >
                  {k!.label}
                </span>
                <span aria-hidden className="h-[2px] w-8" style={{ backgroundColor: k!.color }} />
              </span>
            ) : !k ? (
              <span
                className="mb-3 block font-mono text-[12.5px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: 'var(--sheet-muted)' }}
              >
                {idx >= 0 ? String(idx + 1).padStart(2, '0') : '··'}
              </span>
            ) : null}
            <span
              className="block font-display text-[clamp(1.6rem,2.6vw,1.75rem)] font-medium leading-[1.15]"
              style={{ color: 'var(--sheet-ink)' }}
            >
              {children}
            </span>
          </h2>
        )
      },
      p({ node: _n, children, ...props }) {
        return (
          <p
            className="mb-7 font-serif leading-[1.78]"
            style={{ color: 'var(--sheet-ink)', fontSize: 'var(--reader-body, 19px)' }}
            {...props}
          >
            {children}
          </p>
        )
      },
      // Footnote refs: render as plain superscript markers (the sources ledger
      // is rendered from structured issue.sources, so gfm's footnote jump links
      // would point at a list we deliberately suppress).
      sup({ node, children, ...props }) {
        const offset = node?.position?.start?.offset
        const needsSep =
          typeof offset === 'number' && refContinuations.has(offset)
        return (
          <sup {...props}>
            {needsSep ? <span style={{ fontWeight: 400 }}>{refSep}</span> : null}
            {collectText(children)}
          </sup>
        )
      },
      strong({ node: _n, children, ...props }) {
        return (
          <strong className="font-medium" {...props}>
            {children}
          </strong>
        )
      },
      a({ node: _n, children, ...props }) {
        return (
          <a
            className="underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
            style={{ color: 'var(--sheet-ink)', textDecorationColor: 'var(--dropcap-color)' }}
            {...props}
          >
            {children}
          </a>
        )
      },
      blockquote({ node: _n, children, ...props }) {
        return (
          <blockquote
            className="my-10 border-l-2 py-1 pl-6 font-display text-[clamp(1.25rem,2.4vw,1.625rem)] italic leading-[1.35]"
            style={{
              borderColor: 'var(--dropcap-color)',
              color: 'var(--sheet-ink)',
            }}
            {...props}
          >
            {children}
          </blockquote>
        )
      },
      hr() {
        return (
          <div
            aria-hidden
            className="my-12 text-center font-mono text-[12px] tracking-[0.5em]"
            style={{ color: 'var(--sheet-muted)' }}
          >
            ◆ ◆ ◆
          </div>
        )
      },
      img({ node: _n, src, alt, title, ...props }) {
        return (
          <figure className="my-10">
            <img
              src={versionedAsset(src) ?? ''}
              alt={alt ?? ''}
              loading="lazy"
              className="w-full rounded-[3px] border"
              style={{ borderColor: 'var(--sheet-line)', backgroundColor: 'var(--sheet-2)' }}
              {...props}
            />
            {title || alt ? (
              <figcaption
                className="mx-auto mt-3 max-w-[40rem] text-center font-mono text-[11.5px] leading-[1.6] tracking-[0.02em]"
                style={{ color: 'var(--sheet-muted)' }}
              >
                {title ?? alt}
              </figcaption>
            ) : null}
          </figure>
        )
      },
      table({ node: _n, children, ...props }) {
        return (
          <div className="my-9 overflow-x-auto">
            <table
              className="w-full border-collapse font-mono text-[12.5px] leading-[1.6] tnum"
              style={{ color: 'var(--sheet-ink)' }}
              {...props}
            >
              {children}
            </table>
          </div>
        )
      },
      th({ node: _n, children, ...props }) {
        return (
          <th
            className="border px-3 py-2.5 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em]"
            style={{
              borderColor: 'var(--sheet-line)',
              backgroundColor: 'var(--sheet-2)',
              color: 'var(--sheet-ink)',
            }}
            {...props}
          >
            {children}
          </th>
        )
      },
      td({ node: _n, children, ...props }) {
        const text = collectText(children).trim()
        const tone = tableCellTone(text)
        const hasArrow = /^[▲▼]/.test(text)
        return (
          <td
            className="border px-3 py-2 align-top"
            style={{
              borderColor: 'var(--sheet-line)',
              color: tone ? `var(--cbb-${tone})` : undefined,
              fontWeight: tone ? 500 : undefined,
            }}
            {...props}
          >
            {tone && !hasArrow ? (
              <span aria-hidden style={{ marginRight: 4 }}>
                {tone === 'up' ? '▲' : '▼'}
              </span>
            ) : null}
            {children}
          </td>
        )
      },
      ul({ node: _n, children, ...props }) {
        return (
          <ul
            className="mb-7 list-disc space-y-2 pl-6 font-serif leading-[1.78] marker:text-[color:var(--sheet-muted)]"
            style={{ color: 'var(--sheet-ink)', fontSize: 'var(--reader-body, 19px)' }}
            {...props}
          >
            {children}
          </ul>
        )
      },
      ol({ node: _n, children, ...props }) {
        return (
          <ol
            className="mb-7 list-decimal space-y-2 pl-6 font-serif leading-[1.78] marker:font-mono marker:text-[0.75em] marker:text-[color:var(--sheet-muted)]"
            style={{ color: 'var(--sheet-ink)', fontSize: 'var(--reader-body, 19px)' }}
            {...props}
          >
            {children}
          </ol>
        )
      },
      code({ node: _n, children, className, ...props }) {
        // Inline code only (no fenced blocks in brief copy, but stay safe)
        if (className?.includes('language-')) {
          return (
            <code className={className} {...props}>
              {children}
            </code>
          )
        }
        return (
          <code
            className="rounded-[2px] px-1.5 py-0.5 font-mono text-[0.82em]"
            style={{ backgroundColor: 'var(--sheet-2)', color: 'var(--sheet-ink)' }}
            {...props}
          >
            {children}
          </code>
        )
      },
      section({ node, children, ...props }) {
        const isFootnotes =
          node?.properties?.dataFootnotes !== undefined ||
          String(node?.properties?.className ?? '').includes('footnotes')
        // gfm groups `[^n]:` definitions into a footnotes section; the sources
        // ledger is rendered from structured issue.sources instead, so suppress
        // the duplicate list here.
        if (isFootnotes) return null
        return <section {...props}>{children}</section>
      },
    }
    return { ...map, horizonbox: HorizonBox } as Components
  }, [headings, kickerSeq, refContinuations, refSep])

  return (
    <div className="cbb-reader">
      <style>{READER_CSS}</style>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHorizon]}
        components={components}
        skipHtml
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
