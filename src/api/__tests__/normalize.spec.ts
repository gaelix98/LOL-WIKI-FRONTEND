import { describe, expect, it } from 'vitest'

import {
  canonicalWikiPath,
  normalizeChampions,
  normalizeSearch,
  normalizeWikiIndex,
  parseCatalogTitles,
  parseWikiPath,
  prettifySlug,
} from '../normalize'

describe('normalizeWikiIndex', () => {
  it('keeps one page per catalog entity plus patch notes, without index or history pages', () => {
    const index = normalizeWikiIndex([
      'index.md',
      'facts/index.md',
      'facts/champions/Ahri.md',
      'facts/champions/Ahri/patch-history.md',
      'facts/items/1001.md',
      'knowledge/patches/26.23.md',
    ])
    expect(index.pages.map((p) => [p.slug, p.kind, p.group, p.title])).toEqual([
      ['facts/champions/Ahri.md', 'fact', 'champions', 'Ahri'],
      ['facts/items/1001.md', 'fact', 'items', '1001'],
      ['knowledge/patches/26.23.md', 'patch', 'patches', 'Patch 26.23'],
    ])
  })
})

describe('parseWikiPath', () => {
  it('recognises canonical, history and legacy per-version catalog paths', () => {
    expect(parseWikiPath('facts/champions/AurelionSol.md')).toMatchObject({
      kind: 'fact',
      group: 'champions',
      id: 'AurelionSol',
      title: 'Aurelion Sol',
    })
    expect(parseWikiPath('facts/items/3006/patch-history.md')).toMatchObject({
      kind: 'history',
      group: 'items',
      id: '3006',
    })
    expect(parseWikiPath('facts/classic/champions/Jade_Ahri.md')).toMatchObject({
      kind: 'fact',
      group: 'champions',
      id: 'Jade_Ahri',
      mode: 'classic',
    })
    expect(parseWikiPath('facts/modes/league-classic/index.md')).toMatchObject({ kind: 'index' })
    expect(parseWikiPath('facts/16.14.1/en_US/champions/Ahri.md')).toMatchObject({
      kind: 'fact',
      group: 'champions',
      id: 'Ahri',
      version: '16.14.1',
    })
    expect(canonicalWikiPath('facts/16.14.1/en_US/champions/Ahri.md')).toBe(
      'facts/champions/Ahri.md',
    )
    expect(canonicalWikiPath('facts/16.14.1/en_US/index.md')).toBe('facts/index.md')
    expect(canonicalWikiPath('knowledge/patches/26.23.md')).toBe('knowledge/patches/26.23.md')
  })
})

describe('parseCatalogTitles', () => {
  it('maps catalog index links to display names', () => {
    const html =
      '<ul><li><a href="champions/Belveth.md">Bel\'Veth</a></li><li><a href="items/1001.md">Boots</a></li></ul>'
    expect([...parseCatalogTitles(html, 'facts')]).toEqual([
      ['facts/champions/Belveth.md', "Bel'Veth"],
      ['facts/items/1001.md', 'Boots'],
    ])
  })
})

describe('normalizeChampions', () => {
  it('derives readable names and canonical wiki pages from Data Dragon ids', () => {
    expect(normalizeChampions(['AurelionSol'])).toEqual([
      {
        id: 'AurelionSol',
        name: 'Aurelion Sol',
        tags: [],
        page: 'facts/champions/AurelionSol.md',
      },
    ])
    expect(prettifySlug('miss-fortune.md')).toBe('Miss Fortune')
  })
})

describe('normalizeSearch', () => {
  it('keeps the best hit per section, sorted by score', () => {
    const hit = (score: number) => ({
      path: 'facts/champions/Ahri.md',
      heading: 'Ahri / Infobox',
      text: 'Mage,   Assassin',
      score,
    })
    const results = normalizeSearch([
      hit(9),
      hit(11.5),
      {
        path: 'knowledge/patches/26.23.md',
        heading: 'Patch 26.23 / Ahri',
        text: 'Buff',
        score: 20,
      },
    ])
    expect(results).toEqual([
      {
        slug: 'knowledge/patches/26.23.md',
        title: 'Patch 26.23',
        section: 'Ahri',
        snippet: 'Buff',
        score: 20,
        version: undefined,
      },
      {
        slug: 'facts/champions/Ahri.md',
        title: 'Ahri',
        section: 'Infobox',
        snippet: 'Mage, Assassin',
        score: 11.5,
        version: undefined,
      },
    ])
  })
})
