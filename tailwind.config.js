/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        secondary: 'var(--color-secondary)',
        background: 'var(--color-background)',
        surface: 'var(--color-surface)',
        'soft-green': 'var(--color-soft-accent)',
        'text-primary': 'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
        line: 'var(--color-border)',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      borderRadius: {
        'layout-sm': 'var(--layout-radius-sm)',
        'layout-md': 'var(--layout-radius-md)',
        'layout-lg': 'var(--layout-radius-lg)',
      },
    },
  },
}
