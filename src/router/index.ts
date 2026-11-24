import { createRouter, createWebHistory } from 'vue-router'

import { prettifySlug } from '@/api/normalize'
import { ENTITY_SLUG_PATTERN } from '@/utils/entityRoutes'
import ChatView from '@/views/ChatView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/chat/:id?',
      alias: '/',
      name: 'chat',
      component: ChatView,
      props: true,
      meta: { title: 'Oracolo' },
    },
    {
      path: '/wiki/:page?',
      name: 'wiki',
      component: () => import('@/views/WikiView.vue'),
      props: true,
      meta: { title: 'Codex' },
    },
    {
      path: '/campioni',
      name: 'champions',
      component: () => import('@/views/ChampionsView.vue'),
      meta: { title: 'Campioni' },
    },
    {
      path: `/:kind(${ENTITY_SLUG_PATTERN})/:id`,
      name: 'entity',
      component: () => import('@/views/EntityView.vue'),
      props: true,
      meta: { title: 'Codex' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Pagina non trovata' },
    },
  ],
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
})

router.afterEach((to) => {
  const section = typeof to.meta.title === 'string' ? to.meta.title : undefined
  const page =
    to.name === 'wiki' && typeof to.params.page === 'string'
      ? prettifySlug(to.params.page)
      : undefined
  document.title = [page, section, 'LoL Knowledge Wiki'].filter(Boolean).join(' · ')
})

export default router
