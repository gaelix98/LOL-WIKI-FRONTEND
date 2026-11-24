const DAY = 86_400_000

const BUCKETS = [
  { label: 'Oggi', maxDays: 0 },
  { label: 'Ieri', maxDays: 1 },
  { label: 'Ultimi 7 giorni', maxDays: 7 },
  { label: 'Ultimi 30 giorni', maxDays: 30 },
  { label: 'Meno recenti', maxDays: Infinity },
] as const

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/** Groups items (already sorted newest first) into calendar-relative buckets. */
export function groupByRecency<T>(
  items: readonly T[],
  dateOf: (item: T) => string,
  now = new Date(),
): Array<{ label: string; items: T[] }> {
  const today = startOfDay(now)
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const days = Math.max(0, Math.round((today - startOfDay(new Date(dateOf(item)))) / DAY))
    const { label } = BUCKETS.find((bucket) => days <= bucket.maxDays)!
    const bucket = groups.get(label)
    if (bucket) bucket.push(item)
    else groups.set(label, [item])
  }
  return BUCKETS.filter((bucket) => groups.has(bucket.label)).map((bucket) => ({
    label: bucket.label,
    items: groups.get(bucket.label)!,
  }))
}

/** "14:05" for today, "24 nov" otherwise. */
export function shortStamp(iso: string, now = new Date()): string {
  const date = new Date(iso)
  return startOfDay(date) === startOfDay(now)
    ? date.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
}
