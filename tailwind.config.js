/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Warm paper base: the page reads as a field notebook page, not a screen glow.
        paper: {
          50: '#FFFDF7',
          100: '#F6F1E3',
          200: '#EDE5D2',
          300: '#DED3BA',
        },
        // Ink, not pure black: darker than any paper tone, softer than #000.
        ink: {
          DEFAULT: '#16281F',
          soft: '#33473C',
          muted: '#5C6B60',
        },
        // Core brand green, sampled from the biopesticide/leaf subject.
        leaf: {
          50: '#EAF2E5',
          100: '#D6E7D0',
          300: '#94C0A0',
          500: '#2E7D54',
          600: '#1F6F4A',
          700: '#175539',
          900: '#12271C',
        },
        // Single accent: harvest amber from the SIKAP field photo, used for status and warnings only.
        harvest: {
          100: '#F6E3C8',
          300: '#E6B879',
          400: '#D99543',
          500: '#C67328',
          700: '#8A4A12',
        },
      },
      fontFamily: {
        // System faces only: a field PWA must paint instantly on poor rural signal.
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
        mono: ['var(--font-mono)'],
      },
      maxWidth: {
        page: '76rem',
      },
    },
  },
  plugins: [],
};
