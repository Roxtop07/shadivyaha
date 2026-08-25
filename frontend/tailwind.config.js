/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // Velvet Mauve & Royal Purple (Swatch 1)
          purple: {
            50: '#FAF5FA',
            100: '#F4EAF3',
            200: '#E5CEE3',
            300: '#D0A9CC',
            400: '#A66E9F',
            500: '#764D74',
            600: '#5E3D5C', // Dominant structural purple
            700: '#4A2C49',
            800: '#391F38',
            900: '#281327',
            950: '#190918',
          },
          // Vibrant Cherry Blossom Rose (Swatch 3)
          rose: {
            50: '#FDF5F6',
            100: '#FCEBF0',
            200: '#F9CAD7',
            300: '#F3A3B7',
            400: '#E87E97',
            500: '#D97387', // Vibrant cherry blossom pink
            600: '#C45A6F',
            700: '#A74255',
            800: '#873142',
            900: '#68202F',
          },
          // Slate Lavender Grey (Swatch 2)
          slate: {
            50: '#F6F6F9',
            100: '#ECEBF1',
            200: '#D7D5E0',
            300: '#B8B5C7',
            400: '#9794AB',
            500: '#7D7992', // Refined purple-grey
            600: '#67637B',
            700: '#534F64',
            800: '#3F3C4C',
            900: '#2B2834',
          },
          // Soft Cherry Blossom Blush (Swatch 4)
          blush: {
            50: '#FFF9F8',
            100: '#FFF2F0',
            200: '#FCE5E2',
            300: '#FAD3CE', // Petal blush highlight
            400: '#F5B8B1',
            500: '#EC9A91',
          },
          // Cashmere Taupe Canvas (Swatch 5)
          cashmere: {
            50: '#FAF6F6', // Primary soft canvas background
            100: '#F5ECEC',
            200: '#E6D8D8',
            300: '#D3C1C1',
            400: '#C8B4B4',
            500: '#B49E9E',
          },
          // Semantic mappings for compatibility
          maroon: {
            50: '#FAF5FA',
            100: '#F4EAF3',
            200: '#E5CEE3',
            300: '#D0A9CC',
            400: '#A66E9F',
            500: '#764D74',
            600: '#5E3D5C',
            700: '#4A2C49',
            800: '#391F38',
            900: '#281327',
            950: '#190918',
          },
          burgundy: {
            50: '#FAF5FA',
            100: '#F4EAF3',
            200: '#E5CEE3',
            300: '#D0A9CC',
            400: '#A66E9F',
            500: '#764D74',
            600: '#5E3D5C',
            700: '#4A2C49',
            800: '#391F38',
            900: '#281327',
            950: '#190918',
          },
          gold: {
            50: '#FFF9F8',
            100: '#FFF2F0',
            200: '#FCE5E2',
            300: '#FAD3CE',
            400: '#E87E97',
            500: '#D97387',
            600: '#C45A6F',
            700: '#A74255',
            800: '#5E3D5C',
            900: '#391F38',
          },
          ivory: {
            50: '#FAF6F6',
            100: '#F5ECEC',
            200: '#E6D8D8',
            300: '#D3C1C1',
            400: '#C8B4B4',
            500: '#B49E9E',
          },
          sage: {
            50: '#F2F7F4',
            100: '#EAF3EF',
            200: '#C7DFD4',
            300: '#9EBEB0',
            400: '#649781',
            500: '#2E6F54',
            600: '#245943',
            700: '#1C4D39',
            800: '#153A2B',
            900: '#0E271D',
          },
          terracotta: {
            50: '#FDF5F6',
            100: '#FCEBF0',
            200: '#F9CAD7',
            300: '#F3A3B7',
            400: '#E87E97',
            500: '#D97387',
            600: '#C45A6F',
            700: '#A74255',
            800: '#873142',
            900: '#68202F',
          },
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Outfit', 'system-ui', 'sans-serif'],
        heading: ['Playfair Display', 'Cinzel', 'serif'],
        serif: ['Playfair Display', 'Cinzel', 'serif'],
      },
      boxShadow: {
        '2xs': '0 1px 2px rgba(94, 61, 92, 0.04)',
        xs: '0 1px 3px rgba(94, 61, 92, 0.06)',
        luxury: '0 10px 30px -10px rgba(94, 61, 92, 0.12), 0 2px 6px -1px rgba(217, 115, 135, 0.08)',
        regal: '0 12px 36px -10px rgba(40, 19, 39, 0.35)',
        pinkGlow: '0 0 25px -5px rgba(217, 115, 135, 0.35)',
        purpleGlow: '0 0 30px -5px rgba(94, 61, 92, 0.3)',
      },
    },
  },
  plugins: [],
};
