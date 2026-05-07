/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        dao: {
          bg: '#0A0B0F',
          surface: '#111318',
          card: '#161921',
          border: '#1E2330',
          'border-light': '#252D3D',
          accent: '#4F8EF7',
          'accent-dim': '#2A4B8A',
          yes: '#22C55E',
          'yes-dim': '#14532D',
          no: '#EF4444',
          'no-dim': '#7F1D1D',
          warn: '#F59E0B',
          'warn-dim': '#78350F',
          text: '#E8ECF4',
          muted: '#6B7A9E',
          subtle: '#3A4560',
        },
      },
      backgroundImage: {
        'grid-pattern': "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg stroke='%231E2330' stroke-width='0.5'%3E%3Cpath d='M40 0H0v40'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        'radial-glow': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(79,142,247,0.12), transparent)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.5s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
        'slide-in-right': 'slideInRight 0.3s ease forwards',
        'count-up': 'countUp 1s ease forwards',
        'glow': 'glow 3s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideInRight: { from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        glow: {
          from: { boxShadow: '0 0 20px rgba(79,142,247,0.1)' },
          to: { boxShadow: '0 0 40px rgba(79,142,247,0.25)' }
        },
      },
      boxShadow: {
        'dao': '0 4px 24px rgba(0,0,0,0.4)',
        'dao-lg': '0 8px 48px rgba(0,0,0,0.5)',
        'accent': '0 0 20px rgba(79,142,247,0.3)',
        'yes': '0 0 20px rgba(34,197,94,0.2)',
        'no': '0 0 20px rgba(239,68,68,0.2)',
      },
    },
  },
  plugins: [],
}
