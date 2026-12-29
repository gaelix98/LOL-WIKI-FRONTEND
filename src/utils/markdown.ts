import DOMPurify from 'dompurify'
import { Marked } from 'marked'

import type { Source } from '@/api/types'

/** Attribute that marks anchors pointing at another wiki page. */
export const WIKI_LINK_ATTR = 'data-wiki-target'

const EXTERNAL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i

/** Joins `href` onto the directory of `basePath`, resolving `.` and `..`. */
function resolveRelative(href: string, basePath?: string): string {
  const parts = basePath && !href.startsWith('/') ? basePath.split('/').slice(0, -1) : []
  for (const segment of href.replace(/^\/+/, '').split('/')) {
    if (segment === '..') parts.pop()
    else if (segment && segment !== '.') parts.push(segment)
  }
  return parts.join('/')
}

/**
 * Maps an href found in wiki HTML to a wiki path, or null for anchors/external links.
 * "/api/wiki/facts/…/Ahri.md#q" → "facts/…/Ahri.md"; "1001.md" on "facts/…/items/3006.md"
 * → "facts/…/items/1001.md".
 */
export function wikiTargetFromHref(href: string, basePath?: string): string | null {
  if (!href || href.startsWith('#') || EXTERNAL.test(href)) return null
  const path = decodeURIComponent(href.split(/[?#]/)[0] ?? '')
  const apiPath = /^\/?(?:api\/)?wiki\//.test(path)
  const target = apiPath
    ? path.replace(/^\/?(?:api\/)?wiki\//, '')
    : resolveRelative(path, basePath)
  return target || null
}

/** Base path of the HTML being sanitized; read by the (global) DOMPurify hook. */
let currentBase: string | undefined
let hooksInstalled = false

function installHooks() {
  if (!hooksInstalled) {
    hooksInstalled = true
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
      if (node.tagName !== 'A') return
      const href = node.getAttribute('href') ?? ''
      const wikiTarget = node.getAttribute(WIKI_LINK_ATTR) ?? wikiTargetFromHref(href, currentBase)
      if (wikiTarget) {
        const [path = '', hash] = wikiTarget.split('#', 2)
        node.setAttribute(WIKI_LINK_ATTR, wikiTarget)
        node.setAttribute(
          'href',
          `/wiki/${encodeURIComponent(path)}${hash ? `#${encodeURIComponent(hash)}` : ''}`,
        )
        node.removeAttribute('target')
      } else if (EXTERNAL.test(href)) {
        node.setAttribute('target', '_blank')
        node.setAttribute('rel', 'noopener noreferrer')
      }
    })
  }
}

/** Sanitizes untrusted HTML; relative links are resolved against `basePath`. */
export function sanitizeHtml(html: string, basePath?: string): string {
  installHooks()
  currentBase = basePath
  try {
    return DOMPurify.sanitize(html, {
      ADD_ATTR: [WIKI_LINK_ATTR, 'target'],
      FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe'],
    })
  } finally {
    currentBase = undefined
  }
}

const marked = new Marked({ gfm: true, breaks: true })

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const escapeText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** `[[Ahri]]` / `[[champions/ahri|Ahri]]` → wiki anchors (LLM-wiki convention). */
function expandWikiLinks(markdown: string): string {
  return markdown.replace(
    /\[\[([^\]|\n]+)(?:\|([^\]\n]+))?\]\]/g,
    (_, target: string, label?: string) => {
      const slug = target.trim()
      const text = (label ?? slug.split('/').pop() ?? slug).trim()
      return `<a ${WIKI_LINK_ATTR}="${escapeAttr(slug)}" href="#">${escapeText(text)}</a>`
    },
  )
}

/** Normalizes a Markdown heading into a deterministic anchor id. */
export function headingSlug(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Anchor id for a source section path like "Upcoming Skins & Chromas / T1 Galio". */
export function sectionAnchor(section: string): string {
  const leaf = section
    .replace(/\s*\(part \d+\/\d+\)$/i, '')
    .split(' / ')
    .pop()
    ?.trim()
  return leaf ? headingSlug(leaf) : ''
}

/** `[1]`, `[1, 3]` → superscript links to the cited source pages (and exact section when known). */
function linkCitations(markdown: string, sources: readonly Source[]): string {
  if (!sources.length) return markdown
  const byNumber = new Map(sources.map((source) => [source.number, source]))
  return markdown.replace(/\[(\d+(?:\s*,\s*\d+)*)\](?!\()/g, (match, group: string) => {
    const numbers = group.split(',').map((n) => Number(n.trim()))
    if (!numbers.every((n) => byNumber.has(n))) return match
    const links = numbers.map((n) => {
      const source = byNumber.get(n)!
      const anchor = source.section ? sectionAnchor(source.section) : ''
      const target = anchor ? `${source.path}#${anchor}` : source.path
      const label = source.section ? `Fonte ${n}: ${source.section}` : `Fonte ${n}`
      return `<a class="cite" ${WIKI_LINK_ATTR}="${escapeAttr(target)}" href="#" title="${escapeAttr(label)}" aria-label="${escapeAttr(label)}">${n}</a>`
    })
    return `<sup class="cites">${links.join('')}</sup>`
  })
}

/** Renders untrusted Markdown (LLM output) to sanitized HTML. */
export function renderMarkdown(markdown: string, sources: readonly Source[] = []): string {
  const html = marked.parse(linkCitations(expandWikiLinks(markdown), sources), { async: false })
  return sanitizeHtml(html)
}

/** Single-line Markdown (bold, italics, code) from sources, sanitized; no block elements. */
export function renderInline(markdown: string): string {
  return sanitizeHtml(marked.parseInline(markdown, { async: false }))
}
