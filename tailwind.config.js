/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ark-bg':            '#0C0B09',
        'ark-surface':       '#F4EFE6',
        'ark-card':          '#FFFFFF',
        'ark-primary':       '#2A5C14',
        'ark-primary-hover': '#1E4510',
        'ark-accent':        '#4B8C2F',
        'ark-text':          '#1A1A16',
        'ark-text-inverse':  '#F4EFE6',
        'ark-muted':         '#7A7568',
        'ark-border':        '#E2DBD0',
        'ark-error':         '#DC2626',
        'ark-warning':       '#D97706',
        'ark-badge-done':    '#D1F2C3',
        'ark-badge-active':  '#2A5C14',
        'ark-badge-pending': '#E2DBD0',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      maxWidth: {
        'mobile': '430px',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
