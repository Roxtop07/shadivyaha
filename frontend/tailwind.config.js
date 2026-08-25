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
          maroon: {
            50: '#FAF2F4',
            100: '#F4E3E7',
            200: '#E7BAC3',
            300: '#D78FA0',
            400: '#BF5E76',
            500: '#A33B53',
            600: '#7A2E3A', // Primary maroon accent
            700: '#5C1B26',
            800: '#4A121D',
            900: '#340912',
            950: '#20040A',
          },
          // Keep burgundy as alias for backward compatibility
          burgundy: {
            50: '#FAF2F4',
            100: '#F4E3E7',
            200: '#E7BAC3',
            300: '#D78FA0',
            400: '#BF5E76',
            500: '#A33B53',
            600: '#7A2E3A',
            700: '#5C1B26',
            800: '#4A121D',
            900: '#340912',
            950: '#20040A',
          },
          gold: {
            50: '#FCFAF5',
            100: '#F8F3E6',
            200: '#F0E5C8',
            300: '#E5D3A3',
            400: '#D8BF7D',
            500: '#C9A15C', // Muted gold accent
            600: '#A98342',
            700: '#85642D',
            800: '#5F461D',
            900: '#3D2C11',
          },
          ivory: {
            50: '#FDFBF8',
            100: '#FBF7F2', // Primary warm ivory canvas
            200: '#F4EEE4',
            300: '#EBE2D3',
            400: '#DDD0BC',
            500: '#C8B79D',
          },
          sage: {
            50: '#F2F7F4',
            100: '#EAF3EF', // Sage soft track
            200: '#C7DFD4',
            300: '#9EBEB0',
            400: '#649781',
            500: '#2E6F54', // Confirmed / Success
            600: '#245943',
            700: '#1C4D39',
            800: '#153A2B',
            900: '#0E271D',
          },
          terracotta: {
            50: '#FCF5F3',
            100: '#FBECE7', // Terracotta soft track
            200: '#F6D2C8',
            300: '#EDB0A0',
            400: '#DF8B74',
            500: '#C86D51', // Pending / Attention
            600: '#AA533A',
            700: '#8E3E26',
            800: '#6E2D1A',
            900: '#4A1C0E',
          },
          rose: {
            50: '#FAF2F4',
            100: '#F8EBEF', // Dusty rose soft track
            200: '#ECCDD7',
            300: '#DFA7B8',
            400: '#C8768F',
            500: '#A3485E', // Declined / Regret
            600: '#8A354A',
            700: '#6C2434',
            800: '#521824',
            900: '#380E17',
          },
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        heading: ['Cinzel', 'Playfair Display', 'serif'],
        serif: ['Playfair Display', 'Cinzel', 'serif'],
      },
      boxShadow: {
        '2xs': '0 1px 2px rgba(122, 46, 58, 0.04)',
        xs: '0 1px 3px rgba(122, 46, 58, 0.06)',
        luxury: '0 10px 30px -10px rgba(122, 46, 58, 0.08), 0 2px 6px -1px rgba(201, 161, 92, 0.06)',
        regal: '0 12px 36px -10px rgba(74, 18, 29, 0.25)',
      },
    },
  },
  plugins: [],
};
