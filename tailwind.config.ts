import type { Config } from 'tailwindcss'

const token = (name: string) => `rgb(var(--${name}-rgb) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: { '3xl': '1900px' },
      fontFamily: { sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'] },
      colors: {
        surface: {
          page: token('surface-page'),
          card: token('surface-card'),
          subtle: token('surface-subtle'),
          'subtle-hover': token('surface-subtle-hover'),
          video: token('surface-video'),
          hud: 'var(--surface-hud)',
        },
        brand: {
          primary: token('brand-primary'),
          'primary-hover': token('brand-primary-hover'),
          deep: token('brand-deep'),
          warm: token('brand-warm'),
          ink: token('brand-ink'),
        },
        content: {
          heading: token('text-heading'),
          primary: token('text-primary'),
          secondary: token('text-secondary'),
          muted: token('text-muted'),
          'on-brand': token('text-on-brand'),
        },
        line: {
          DEFAULT: token('border-default'),
          muted: token('border-muted'),
          strong: token('border-strong'),
        },
        status: {
          present: token('status-present'),
          empty: token('status-empty'),
          alert: token('status-alert'),
          idle: token('status-idle'),
          outside: token('status-outside'),
          'server-slow': token('status-server-slow'),
        },
      },
      borderRadius: {
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        card: 'var(--radius-card)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        'card-hover': 'var(--shadow-card-hover)',
        control: 'var(--shadow-control)',
        brand: 'var(--shadow-brand)',
      },
    },
  },
  plugins: [],
} satisfies Config
