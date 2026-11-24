import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  mdiBookOpenPageVariantOutline,
  mdiChatProcessingOutline,
  mdiShieldSwordOutline,
} from '@mdi/js'

export interface NavItem {
  name: 'chat' | 'wiki' | 'champions'
  label: string
  icon: string
}

/** Primary sections, shared by the desktop tabs and the mobile bottom bar. */
export const NAV_ITEMS: readonly NavItem[] = [
  { name: 'chat', label: 'Oracolo', icon: mdiChatProcessingOutline },
  { name: 'wiki', label: 'Codex', icon: mdiBookOpenPageVariantOutline },
  { name: 'champions', label: 'Campioni', icon: mdiShieldSwordOutline },
]

/** Section highlighted in the navigation: entity profiles live under Campioni or Codex. */
export function useActiveSection() {
  const route = useRoute()
  return computed<NavItem['name'] | undefined>(() => {
    if (route.name === 'entity') return route.params.kind === 'campioni' ? 'champions' : 'wiki'
    return NAV_ITEMS.find((item) => item.name === route.name)?.name
  })
}
