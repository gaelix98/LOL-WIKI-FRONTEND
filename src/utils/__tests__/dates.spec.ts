import { describe, expect, it } from 'vitest'

import { groupByRecency } from '../dates'

describe('groupByRecency', () => {
  it('buckets by calendar day relative to now, keeping order', () => {
    const now = new Date(2026, 10, 24, 9, 0)
    const at = (day: number, hour = 12) => ({ at: new Date(2026, 10, day, hour).toISOString() })
    const items = [at(24, 8), at(23, 23), at(20), at(1), { at: '2025-01-01T00:00:00Z' }]
    const groups = groupByRecency(items, (item) => item.at, now)
    expect(groups.map((g) => [g.label, g.items.length])).toEqual([
      ['Oggi', 1],
      ['Ieri', 1],
      ['Ultimi 7 giorni', 1],
      ['Ultimi 30 giorni', 1],
      ['Meno recenti', 1],
    ])
  })
})
