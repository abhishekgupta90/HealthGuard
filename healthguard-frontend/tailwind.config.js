/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        // HealthGuard brand palette
        hg: {
          blue:   '#1d4ed8',
          green:  '#16a34a',
          light:  '#eff6ff',
          dark:   '#0f172a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      animation: {
        'xp-fill':    'xpFill 1.2s ease-out forwards',
        'badge-glow': 'badgePulse 2s infinite',
        'level-up':   'levelUp 0.5s ease-out',
      },
      keyframes: {
        xpFill: {
          '0%':   { width: '0%' },
          '100%': { width: 'var(--xp-width)' }
        },
        badgePulse: {
          '0%, 100%': { filter: 'drop-shadow(0 0 8px rgba(59,130,246,0.6))' },
          '50%':      { filter: 'drop-shadow(0 0 16px rgba(34,197,94,0.8))' }
        },
        levelUp: {
          '0%':   { transform: 'scale(0.5)', opacity: '0' },
          '60%':  { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)',   opacity: '1' }
        }
      },
      boxShadow: {
        'hg': '0 4px 24px rgba(29,78,216,0.15)',
        'hg-lg': '0 8px 40px rgba(29,78,216,0.2)',
      },
      backgroundImage: {
        'hg-gradient': 'linear-gradient(135deg, #1d4ed8, #16a34a)',
        'hg-card': 'linear-gradient(135deg, #eff6ff, #f0fdf4)',
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
