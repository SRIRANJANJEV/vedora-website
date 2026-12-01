/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#04060A',
          900: '#070B12',
          800: '#0C121E',
          700: '#131C2E',
          600: '#1E293B',
        },
        vedora: {
          blue: '#2563EB',
          cyan: '#38BDF8',
          glow: '#60A5FA',
          silver: '#E2E8F0',
        },
      },
    },
  },
  plugins: [],
};
