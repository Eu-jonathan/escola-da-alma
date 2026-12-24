/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        linen: {
          DEFAULT: 'rgb(var(--c-linen) / <alpha-value>)',
          warm: 'rgb(var(--c-linen-warm) / <alpha-value>)',
          card: 'rgb(var(--c-surface) / <alpha-value>)',
        },
        sage: {
          DEFAULT: 'rgb(var(--c-sage) / <alpha-value>)',
          light: 'rgb(var(--c-sage-light) / <alpha-value>)',
          dark: 'rgb(var(--c-sage-dark) / <alpha-value>)',
          soft: 'rgb(var(--c-sage-soft) / <alpha-value>)',
          muted: 'rgb(var(--c-sage-muted) / <alpha-value>)',
        },
        terracotta: {
          DEFAULT: 'rgb(var(--c-terracotta) / <alpha-value>)',
          light: 'rgb(var(--c-terracotta-light) / <alpha-value>)',
          dark: 'rgb(var(--c-terracotta-dark) / <alpha-value>)',
          soft: 'rgb(var(--c-terracotta-soft) / <alpha-value>)',
          glow: 'rgb(var(--c-terracotta-glow) / <alpha-value>)',
        },
        sand: {
          DEFAULT: 'rgb(var(--c-sand) / <alpha-value>)',
          light: 'rgb(var(--c-sand-light) / <alpha-value>)',
          dark: 'rgb(var(--c-sand-dark) / <alpha-value>)',
        },
        graphite: {
          DEFAULT: 'rgb(var(--c-graphite) / <alpha-value>)',
          muted: 'rgb(var(--c-graphite-muted) / <alpha-value>)',
          soft: 'rgb(var(--c-graphite-soft) / <alpha-value>)',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        editorial: '14px',
        card: '16px',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(47, 46, 44, 0.05)',
        warm: '0 8px 28px -4px rgba(196, 125, 100, 0.12)',
        nav: '0 -4px 20px rgba(47, 46, 44, 0.06)',
      },
    },
  },
  plugins: [],
};
