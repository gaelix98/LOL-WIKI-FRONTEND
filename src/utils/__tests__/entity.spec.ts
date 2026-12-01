import { describe, expect, it } from 'vitest'

import { routeForPath } from '../entityRoutes'
import { fieldLabel, formatRanks, formatValue, groupSkins, splitTooltip } from '../facts'
import { diffWords } from '../textDiff'

describe('tooltips and skins', () => {
  it('marks placeholders without a published value', () => {
    expect(splitTooltip('Deals 10/20 damage and {{ basedamage }} more.')).toEqual([
      { text: 'Deals 10/20 damage and ' },
      { text: 'basedamage', missing: true },
      { text: ' more.' },
    ])
    expect(splitTooltip('No placeholders')).toEqual([{ text: 'No placeholders' }])
  })

  it('nests chromas under their parent skin', () => {
    expect(
      groupSkins({
        '0': { Name: 'default', Chromas: false },
        '6': { Name: 'Inkshadow', Chromas: true },
        '7': { Name: 'Inkshadow (Ruby)', Chromas: false, 'Parent skin': 6 },
      }),
    ).toEqual([
      { num: '0', name: 'default', chromas: [] },
      { num: '6', name: 'Inkshadow', chromas: ['Inkshadow (Ruby)'] },
    ])
  })
})

describe('diffWords', () => {
  it('marks only the words that changed', () => {
    expect(diffWords('Deals 20 magic damage.', 'Deals 30 magic damage.')).toEqual([
      { type: 'same', text: 'Deals ' },
      { type: 'removed', text: '20' },
      { type: 'added', text: '30' },
      { type: 'same', text: ' magic damage.' },
    ])
  })
})

describe('facts formatting', () => {
  it('translates flattened field paths', () => {
    expect(fieldLabel('W / Cooldown')).toBe('W · Ricarica')
    expect(fieldLabel('Stats / spellblock')).toBe('Statistiche · Resistenza magica')
    expect(fieldLabel('Maps / 30')).toBe('Mappe · Arena')
    expect(fieldLabel('Maps / 999')).toBe('Mappe · Mappa 999')
  })

  it('collapses identical ranks and formats values in Italian', () => {
    expect(formatRanks([7, 7, 7])).toBe('7')
    expect(formatRanks([18, 16.5, 15])).toBe('18 / 16,5 / 15')
    expect(formatValue(true)).toBe('sì')
    expect(formatValue(['Mage', 'Assassin'])).toBe('Mage, Assassin')
  })
})

describe('routeForPath', () => {
  it('opens catalog pages as profiles and everything else in the reader', () => {
    expect(routeForPath('facts/summoner-spells/SummonerFlash.md')).toEqual({
      name: 'entity',
      params: { kind: 'incantesimi', id: 'SummonerFlash' },
    })
    // Citations of the legacy per-version layout open the merged entity profile.
    expect(routeForPath('facts/16.14.1/en_US/champions/Ahri.md')).toEqual({
      name: 'entity',
      params: { kind: 'campioni', id: 'Ahri' },
    })
    // League Classic data reuses item IDs, so the mode travels as a query parameter.
    expect(routeForPath('facts/classic/items/1501.md')).toEqual({
      name: 'entity',
      params: { kind: 'oggetti', id: '1501' },
      query: { modalita: 'classic' },
    })
    expect(routeForPath('facts/modes/aram/index.md')).toEqual({
      name: 'wiki',
      params: { page: 'facts/modes/aram/index.md' },
    })
    expect(routeForPath('facts/champions/Ahri/patch-history.md')).toEqual({
      name: 'wiki',
      params: { page: 'facts/champions/Ahri/patch-history.md' },
    })
    expect(routeForPath('facts/16.14.1/en_US/index.md')).toEqual({
      name: 'wiki',
      params: { page: 'facts/index.md' },
    })
    expect(routeForPath('knowledge/patches/26.23.md')).toMatchObject({ name: 'wiki' })
  })

  it('maps readable item paths to their entity through the resolver', () => {
    const resolve = (path: string) =>
      path === 'facts/items/cloak-of-agility-aram.md'
        ? { kind: 'items' as const, id: '771018', mode: '' as const }
        : undefined
    expect(routeForPath('facts/items/cloak-of-agility-aram.md', resolve)).toEqual({
      name: 'entity',
      params: { kind: 'oggetti', id: '771018' },
    })
    expect(routeForPath('facts/items/cloak-of-agility-aram/patch-history.md', resolve)).toEqual({
      name: 'wiki',
      params: { page: 'facts/items/cloak-of-agility-aram/patch-history.md' },
    })
  })
})
