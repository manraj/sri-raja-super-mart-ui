import { COLORS } from './src/styles/theme.ts'

/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        primary: COLORS.primary,
        secondary: COLORS.secondary,
        background: COLORS.background,
        'soft-green': COLORS.softGreen,
        'text-primary': COLORS.textPrimary,
        'text-secondary': COLORS.textSecondary,
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
    },
  },
}
