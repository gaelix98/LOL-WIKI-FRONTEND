import { describe, expect, it } from 'vitest'

import { renderMarkdown, sanitizeHtml, wikiTargetFromHref } from '../markdown'

describe('renderMarkdown', () => {
  it('links inline citations to their source pages and section anchors', () => {
    const html = renderMarkdown('Il range è 550 [1]. Cooldown 140 s [1, 2]. Non citato [3].', [
      { number: 1, path: 'facts/16.23.1/en_US/champions/Ahri.md' },
      { number: 2, path: 'knowledge/patches/26.23.md', section: 'Champions / Ahri' },
    ])
    expect(html.match(/class="cite"/g)).toHaveLength(3)
    expect(html).toContain('data-wiki-target="facts/16.23.1/en_US/champions/Ahri.md"')
    expect(html).toContain('data-wiki-target="knowledge/patches/26.23.md#ahri"')
    expect(html).toContain('title="Fonte 2: Champions / Ahri"')
    expect(html).toContain('[3]') // unknown numbers stay as text
  })

  it('turns [[wikilinks]] into in-app wiki anchors', () => {
    const html = renderMarkdown('Vedi [[knowledge/patches/26.23.md|Patch 26.23]].')
    expect(html).toContain('data-wiki-target="knowledge/patches/26.23.md"')
    expect(html).toContain('>Patch 26.23</a>')
  })

  it('strips scripts and event handlers from model output', () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)"><script>alert(2)</script>ok')
    expect(html).not.toContain('onerror')
    expect(html).not.toContain('<script')
  })
})

describe('sanitizeHtml', () => {
  it('resolves relative wiki links against the current page and isolates external ones', () => {
    const html = sanitizeHtml(
      '<a href="1001.md">Boots</a><a href="../runes/8005.md">Rune</a><a href="https://x.dev">X</a>',
      'facts/items/3006.md',
    )
    expect(html).toContain('data-wiki-target="facts/items/1001.md"')
    expect(html).toContain('data-wiki-target="facts/runes/8005.md"')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('resolves links between catalog pages, history sub-pages and patch notes', () => {
    const page = sanitizeHtml(
      '<a href="Ahri/patch-history.md">H</a><a href="../../knowledge/patches/26.23.md">P</a>',
      'facts/champions/Ahri.md',
    )
    expect(page).toContain('data-wiki-target="facts/champions/Ahri/patch-history.md"')
    expect(page).toContain('data-wiki-target="knowledge/patches/26.23.md"')
    const history = sanitizeHtml(
      '<a href="../Ahri.md">O</a><a href="../../../knowledge/patches/26.23.md">P</a>',
      'facts/champions/Ahri/patch-history.md',
    )
    expect(history).toContain('data-wiki-target="facts/champions/Ahri.md"')
    expect(history).toContain('data-wiki-target="knowledge/patches/26.23.md"')
  })
})

describe('wikiTargetFromHref', () => {
  it('ignores anchors and protocol links, unwraps API paths', () => {
    expect(wikiTargetFromHref('#lore')).toBeNull()
    expect(wikiTargetFromHref('mailto:a@b.c')).toBeNull()
    expect(wikiTargetFromHref('/api/wiki/knowledge/patches/26.23.md#ahri')).toBe(
      'knowledge/patches/26.23.md',
    )
  })
})
