/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#070B14',
          900: '#0B1220',
          800: '#0F172A',
          700: '#1E293B',
          600: '#334155'
        },
        brand: {
          50:  '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A'
        },
        accent: {
          gold: '#F5B301',
          red:  '#EF4444',
          ice:  '#38BDF8',
          emerald: '#10B981'
        }
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(59,130,246,0.35), 0 10px 40px -10px rgba(59,130,246,0.45)'
      },
      backgroundImage: {
        'grid-blue': "radial-gradient(circle at 1px 1px, rgba(59,130,246,0.12) 1px, transparent 0)"
      }
    }
  },
  plugins: []
};
