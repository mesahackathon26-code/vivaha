/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#F8F9FA',
        'bg-surface': '#FFFFFF',
        'border-soft': '#E5E7EB',
        'text-main': '#111827',
        'text-muted': '#6B7280',
        'accent-main': '#7A1E2C',
        'accent-glow': '#B03A48',
        'accent-light': '#D77A86',
        'maroon-dark': '#5C1622',
        'maroon-soft': '#F5E6E8',
        'gradient-blue': '#5B6EFF',
        'gradient-purple': '#8B5CF6',
        'gradient-orange': '#F59E0B',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['DM Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-sarvam': 'linear-gradient(135deg, #5B6EFF 0%, #8B5CF6 50%, #F59E0B 100%)',
        'gradient-hero': 'radial-gradient(circle at top left, rgba(91, 110, 255, 0.15), transparent 50%), radial-gradient(circle at bottom right, rgba(245, 158, 11, 0.15), transparent 50%)',
      },
      keyframes: {
        'slide-in': {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
      animation: {
        'slide-in': 'slide-in 0.3s ease-out',
      },
    },
  },
  plugins: [],
}
