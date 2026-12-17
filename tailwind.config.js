/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'royal-blue': '#2E63F6',
        'royal-blue-dark': '#1A4CD6',
        'royal-blue-light': '#5687FE',
        'soft-blue': '#EBF1FF',
        'on-soft-blue': '#1C4BC4',
        'bg-slate': '#F4F7FC',
        'surface-secondary': '#EEF3FA',
        'border-subtle': '#E5ECF6',
        'text-primary': '#141C30',
        'text-secondary': '#6F7E95',
        'text-tertiary': '#9EACC0',
        'accent-orange': '#FF9500',
        'accent-orange-bg': '#FFF5E6',
        'accent-green': '#10B981',
        'accent-green-bg': '#E6F8F2',
        'accent-red': '#FF4757',
        'accent-red-bg': '#FFEBEF',
        'accent-cyan': '#00C2FF',
        'accent-cyan-bg': '#E5F8FF',
      },
      fontFamily: {
        sans: [
          'Plus Jakarta Sans',
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif'
        ],
      },
      boxShadow: {
        'card': '0 2px 12px -2px rgba(20, 28, 48, 0.06), 0 1px 4px -1px rgba(20, 28, 48, 0.04)',
        'float': '0 10px 30px -4px rgba(46, 99, 246, 0.25)',
      }
    },
  },
  plugins: [],
}
