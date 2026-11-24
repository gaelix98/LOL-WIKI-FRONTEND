import { describe, expect, it } from 'vitest'

import { routeForPath } from '../entityRoutes'
import { fieldLabel, formatRanks, formatValue } from '../facts'
import { diffWords } from '../textDiff'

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
  it('opens current catalog facts as profiles and everything else in the reader', () => {
    expect(routeForPath('facts/16.23.1/en_US/summoner-spells/SummonerFlash.md', '16.23.1')).toEqual({
      name: 'entity',
      params: { kind: 'incantesimi', id: 'SummonerFlash' },
    })
    // Older-version evidence stays exact.
    expect(routeForPath('facts/16.14.1/en_US/champions/Ahri.md', '16.23.1')).toEqual({
      name: 'wiki',
      params: { page: 'facts/16.14.1/en_US/champions/Ahri.md' },
    })
    expect(routeForPath('knowledge/patches/26.23.md', '16.23.1')).toMatchObject({ name: 'wiki' })
  })
})
