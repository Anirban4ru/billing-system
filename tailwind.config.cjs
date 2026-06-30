/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vintage: {
          900: '#1A1512',
          800: '#2A221E',
          700: '#3D322B',
          gold: '#CBA153',
          red: '#8F3D3D',
          green: '#475B49',
          paper: '#EADDCD',
        }
      },
      fontFamily: {
        sans: ['"Playfair Display"', 'Georgia', 'serif'],
        mono: ['"Courier New"', 'monospace'],
      },
      boxShadow: {
        'vintage-glow': '0 4px 20px rgba(203, 161, 83, 0.15)',
        'vintage-inset': 'inset 0 2px 4px rgba(0,0,0,0.4)',
      }
    },
  },
  plugins: [],
}
