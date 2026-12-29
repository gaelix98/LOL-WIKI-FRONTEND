import { useRouter } from 'vue-router'

import { useWikiStore } from '@/stores/wiki'
import { WIKI_LINK_ATTR } from '@/utils/markdown'

/**
 * Event delegation for sanitized HTML: wiki anchors navigate in-app,
 * while modified clicks (new tab, etc.) keep native behaviour.
 */
export function useWikiLinks() {
  const router = useRouter()
  const wiki = useWikiStore()

  function onClick(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>(
      `a[${WIKI_LINK_ATTR}]`,
    )
    const target = anchor?.getAttribute(WIKI_LINK_ATTR)
    if (!target) return
    event.preventDefault()
    const [rawPath = '', fragment] = target.split('#', 2)
    const resolved = wiki.resolveSlug(rawPath)
    void router.push(wiki.routeFor(fragment ? `${resolved}#${fragment}` : resolved))
  }

  return { onClick }
}
