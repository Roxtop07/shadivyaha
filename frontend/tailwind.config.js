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
          burgundy: {
            50: '#FDF2F4',
            100: '#FBE8EC',
            200: '#F5C2CD',
            300: '#EE9CAE',
            400: '#DF5370',
            500: '#9C243B',
            600: '#7F182C',
            700: '#641323',
            800: '#4E0E1B',
            900: '#340811',
            950: '#20040A',
          },
          gold: {
            50: '#FDFBF4',
            100: '#FAF4E3',
            200: '#F4E5BD',
            300: '#EBD292',
            400: '#DEB95D',
            500: '#CBA034',
            600: '#A98224',
            700: '#84641A',
            800: '#5F4613',
            900: '#3E2D0C',
          },
          emerald: {
            50: '#F0F9F6',
            100: '#DCF2E9',
            200: '#BAE3D1',
            300: '#89CEB2',
            400: '#4FA989',
            500: '#278366',
            600: '#1B6B52',
            700: '#165441',
            800: '#144335',
            900: '#11382C',
            950: '#071F18',
          },
          ivory: {
            50: '#FCFBF8',
            100: '#F8F5EE',
            200: '#EFE9DC',
            300: '#E4DAC6',
            400: '#D5C7AC',
            500: '#C2B090',
          },
          dark: {
            800: '#1C1F26',
            850: '#171A21',
            900: '#12141A',
            950: '#0B0D11',
          }
        }
      },
      fontFamily: {
        serif: ['var(--font-cinzel)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'luxury': '0 10px 30px -10px rgba(100, 19, 35, 0.15), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'luxury-gold': '0 10px 30px -10px rgba(203, 160, 52, 0.25)',
        'card-hover': '0 20px 35px -10px rgba(0, 0, 0, 0.12), 0 8px 10px -4px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
};
