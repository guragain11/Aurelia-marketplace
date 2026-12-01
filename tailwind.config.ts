import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: { DEFAULT: '#C6A15B', dark: '#A8863F', light: '#E3CFA2' },
        ivory: '#FAF8F3',
        beige: '#EDE5D8',
        bone: '#F3EFE7',
        ink: '#252525',
        muted: '#777777',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      maxWidth: { page: '1360px' },
    },
  },
  plugins: [],
};
export default config;
