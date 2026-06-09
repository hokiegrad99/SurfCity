import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ocean: {
          deep: '#0c4a6e',
          mid: '#0369a1',
          light: '#38bdf8',
          pale: '#bae6fd',
        },
        sand: {
          light: '#fef9ef',
          DEFAULT: '#fef3c7',
          dark: '#d4a574',
        },
        seafoam: {
          DEFAULT: '#a7f3d0',
          dark: '#34d399',
        },
        driftwood: {
          DEFAULT: '#78716c',
          dark: '#57534e',
        },
        sunset: {
          orange: '#fb923c',
          red: '#f87171',
        },
      },
      backgroundImage: {
        'gradient-ocean': 'linear-gradient(135deg, #0c4a6e 0%, #0369a1 50%, #38bdf8 100%)',
        'gradient-sand': 'linear-gradient(135deg, #fef9ef 0%, #fef3c7 50%, #d4a574 100%)',
        'gradient-hero': 'linear-gradient(to bottom, #0c4a6e 0%, #0369a1 60%, #38bdf8 100%)',
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
