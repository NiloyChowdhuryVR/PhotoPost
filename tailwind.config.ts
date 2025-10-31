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
        background: '#0b0b0f',
        surface: '#121218',
        muted: '#1b1b24',
        accent: '#7c3aed',
        primary: '#a78bfa',
        text: '#e5e7eb',
        subtext: '#9ca3af'
      },
      boxShadow: {
        card: '0 6px 20px rgba(0,0,0,0.35)'
      }
    },
  },
  plugins: [],
}

export default config


