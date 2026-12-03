import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Official Aurora-Adapted EDC HITAM Colour System
        aurora: {
          teal: '#102F35',      // Main dark cinematic sections
          ivory: '#F5F2E9',     // Warm ivory light sections
          charcoal: '#15191A',  // Dark text & deep surfaces
          sand: '#D5A45D',      // Golden sand highlights (use sparingly)
          emerald: '#65A88A',   // Muted emerald identity accents
          white: '#FFFFFF',     // Pure white hero typography
        },
        edc: {
          indigo: '#102F35',
          azure: '#15191A',
          baltic: '#1C4850',
          steel: '#65A88A',
          glaucous: '#D5A45D',
        },
        canvas: {
          DEFAULT: '#F5F2E9',
          pure: '#FFFFFF',
          subtle: '#EDE8DC',
          card: '#FFFFFF',
          border: 'rgba(21, 25, 26, 0.12)',
        },
        hairline: 'rgba(21, 25, 26, 0.12)',
        pop: {
          white: '#FFFFFF',
          amber: '#D5A45D',
        },
        navy: {
          50: '#F5F2E9',
          100: '#EBE6D9',
          200: '#D4CDC0',
          300: '#9BB2B6',
          400: '#65A88A',
          500: '#3C6D73',
          600: '#214B53',
          700: '#163B42',
          800: '#102F35',
          900: '#15191A',
          950: '#0B1214',
        },
        teal: {
          50: '#F2F9F6',
          100: '#DCEFE7',
          200: '#B8DED0',
          300: '#8AC5B0',
          400: '#65A88A',
          500: '#4B8E71',
          600: '#357057',
          700: '#1E4C4E',
          800: '#102F35',
          900: '#0B2227',
          950: '#061518',
        },
        amber: {
          50: '#FDF8EF',
          100: '#F9EEDB',
          200: '#F0D9B2',
          300: '#E3BF82',
          400: '#D5A45D',
          500: '#C48D3E',
          600: '#A6712C',
          700: '#845722',
          800: '#69441D',
          900: '#543618',
          950: '#2E1C0B',
        },
        hitam: {
          50: '#F2F9F6',
          100: '#DCEFE7',
          200: '#B8DED0',
          300: '#65A88A',
          400: '#65A88A',
          500: '#4B8E71',
          600: '#102F35',
          700: '#102F35',
          800: '#15191A',
          900: '#15191A',
          950: '#0B1214',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-inter)',
          'Inter',
          'var(--font-jakarta)',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
        heading: [
          'var(--font-jakarta)',
          'Plus Jakarta Sans',
          'var(--font-inter)',
          '-apple-system',
          'BlinkMacSystemFont',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'monospace',
        ],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(21, 25, 26, 0.06), 0 1px 2px -1px rgba(21, 25, 26, 0.04)',
        'card': '0 8px 24px -8px rgba(16, 47, 53, 0.12), 0 2px 6px -2px rgba(21, 25, 26, 0.06)',
        'elevated': '0 18px 42px -14px rgba(16, 47, 53, 0.24)',
        'modal': '0 24px 48px -12px rgba(11, 18, 20, 0.45)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up': 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
