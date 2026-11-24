import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { it } from 'vuetify/locale'

/**
 * "Hextech" palette — modelled on the League of Legends client:
 * void navy surfaces, aged-gold trims, parchment text, hextech cyan magic.
 */
export const hextech = {
  void: '#010A13',
  abyss: '#0A1428',
  slate: '#1E2328',
  gold: '#C8AA6E',
  goldDeep: '#785A28',
  goldDark: '#463714',
  parchment: '#F0E6D2',
  ash: '#A09B8C',
  cyan: '#0AC8B9',
  cyanDeep: '#005A82',
  crimson: '#E84057',
} as const

export default createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  locale: { locale: 'it', messages: { it } },
  display: { mobileBreakpoint: 'md' },
  theme: {
    defaultTheme: 'hextech',
    themes: {
      hextech: {
        dark: true,
        colors: {
          background: hextech.void,
          surface: hextech.abyss,
          'surface-bright': hextech.slate,
          'surface-variant': hextech.slate,
          'on-surface-variant': hextech.parchment,
          primary: hextech.gold,
          'on-primary': hextech.void,
          secondary: hextech.cyan,
          'on-secondary': hextech.void,
          error: hextech.crimson,
          info: hextech.cyan,
          success: '#0ACBE6',
          warning: hextech.gold,
          'on-background': hextech.parchment,
          'on-surface': hextech.parchment,
        },
        variables: {
          'border-color': hextech.gold,
          'border-opacity': 0.24,
          'high-emphasis-opacity': 0.95,
          'medium-emphasis-opacity': 0.68,
          'hover-opacity': 0.08,
          'focus-opacity': 0.14,
        },
      },
    },
  },
  defaults: {
    global: { rounded: 0 },
    VBtn: { variant: 'text', rounded: 0, ripple: false },
    VTextField: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VTextarea: { variant: 'outlined', color: 'primary' },
    VTooltip: { location: 'bottom', openDelay: 250 },
    VChip: { rounded: 0, variant: 'outlined', color: 'primary' },
    VList: { bgColor: 'transparent' },
  },
})
