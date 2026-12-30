import { describe, expect, it } from 'vitest'

import { pageContext } from '../pageContext'

describe('pageContext', () => {
  it('tells apart pages that share a name', () => {
    expect(pageContext('facts/champions/Aatrox.md')).toBe('Campione')
    expect(pageContext('facts/classic/champions/Jade_Aatrox.md')).toBe('Campione · League Classic')
    expect(pageContext('facts/lore/champions/aatrox.md')).toBe('Lore · campione')
    expect(pageContext('facts/lore/stories/aatrox-color-story.md')).toBe('Lore · racconto')
    expect(pageContext('knowledge/lore/champions/aatrox.md')).toBe('Lore · riassunto')
    expect(pageContext('facts/items/rabadons-deathcap-aram.md')).toBe('Oggetto')
    expect(pageContext('knowledge/patches/26.22.md')).toBe('Note della patch')
  })

  it('returns nothing for unknown paths', () => {
    expect(pageContext('index.md')).toBe('')
    expect(pageContext('facts/other/thing.md')).toBe('')
  })
})
