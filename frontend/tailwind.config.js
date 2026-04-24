/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#ede4d4',
        paper: '#f8f2e7',
        paperStrong: '#fffaf2',
        ink: '#16232d',
        steel: '#345264',
        rust: '#8e433d',
        brass: '#ae7422',
        pine: '#546d60',
        mist: '#d7cec1',
      },
      fontFamily: {
        display: ['"Newsreader"', 'serif'],
        sans: ['"Manrope"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        dossier: '0 18px 60px rgba(22, 35, 45, 0.12)',
        card: '0 10px 35px rgba(22, 35, 45, 0.09)',
      },
    },
  },
  plugins: [],
}
