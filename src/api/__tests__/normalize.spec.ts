import { describe, expect, it } from 'vitest'

import {
  normalizeChampions,
  normalizeSearch,
  normalizeWikiIndex,
  parseCatalogTitles,
  prettifySlug,
} from '../normalize'

describe('normalizeWikiIndex', () => {
  it('keeps only the latest Data Dragon facts plus patch notes, without index pages', () => {
    const index = normalizeWikiIndex([
      'index.md',
      'facts/16.9.1/en_US/champions/Ahri.md',
      'facts/16.23.1/en_US/champions/Ahri.md',
      'facts/16.23.1/en_US/items/1001.md',
      'facts/16.23.1/en_US/index.md',
      'knowledge/patches/26.23.md',
    ])
    expect(index.latestVersion).toBe('16.23.1') // numeric, not lexicographic, ordering
    expect(index.locale).toBe('en_US')
    expect(index.pages.map((p) => [p.slug, p.kind, p.group, p.title])).toEqual([
      ['facts/16.23.1/en_US/champions/Ahri.md', 'fact', 'champions', 'Ahri'],
      ['facts/16.23.1/en_US/items/1001.md', 'fact', 'items', '1001'],
      ['knowledge/patches/26.23.md', 'patch', 'patches', 'Patch 26.23'],
    ])
  })
})

describe('parseCatalogTitles', () => {
  it('maps catalog index links to display names', () => {
    const html =
      '<ul><li><a href="champions/Belveth.md">Bel\'Veth</a></li><li><a href="items/1001.md">Boots</a></li></ul>'
    expect([...parseCatalogTitles(html, 'facts/16.23.1/en_US')]).toEqual([
      ['facts/16.23.1/en_US/champions/Belveth.md', "Bel'Veth"],
      ['facts/16.23.1/en_US/items/1001.md', 'Boots'],
    ])
  })
})

describe('normalizeChampions', () => {
  it('derives readable names and latest wiki pages from Data Dragon ids', () => {
    expect(normalizeChampions(['AurelionSol'], '16.23.1', 'en_US')).toEqual([
      {
        id: 'AurelionSol',
        name: 'Aurelion Sol',
        tags: [],
        page: 'facts/16.23.1/en_US/champions/AurelionSol.md',
      },
    ])
    expect(prettifySlug('miss-fortune.md')).toBe('Miss Fortune')
  })
})

describe('normalizeSearch', () => {
  it('collapses the same section across versions, keeping the newest', () => {
    const hit = (version: string, score = 11.5) => ({
      path: `facts/${version}/en_US/champions/Ahri.md`,
      heading: 'Ahri / Tags',
      text: 'Mage,   Assassin',
      score,
    })
    const results = normalizeSearch([
      hit('16.14.1'),
      hit('16.23.1'),
      hit('16.15.1'),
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
        slug: 'facts/16.23.1/en_US/champions/Ahri.md',
        title: 'Ahri',
        section: 'Tags',
        snippet: 'Mage, Assassin',
        score: 11.5,
        version: '16.23.1',
      },
    ])
  })
})
