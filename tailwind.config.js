/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cinema: {
          bg: '#09090b',
          surface: '#111115',
          elevated: '#18181f',
          card: '#141419',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-strong': 'rgba(255, 255, 255, 0.16)',
          red: '#e50914',
          'red-hover': '#ff1f2d',
          'red-soft': 'rgba(229, 9, 20, 0.16)',
          gold: '#e5a93c',
          'gold-hover': '#f2be5c',
          'gold-soft': 'rgba(229, 169, 60, 0.15)',
          text: '#f4f4f5',
          muted: '#a1a1aa',
          subtle: '#71717a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Bebas Neue"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      backgroundImage: {
        'hero-vignette':
          'linear-gradient(90deg, rgba(9,9,11,0.96) 0%, rgba(9,9,11,0.82) 30%, rgba(9,9,11,0.38) 58%, rgba(9,9,11,0.06) 100%)',
        'hero-bottom':
          'linear-gradient(180deg, rgba(9,9,11,0) 0%, rgba(9,9,11,0.12) 48%, rgba(9,9,11,0.72) 78%, #09090b 100%)',
        'card-vignette':
          'linear-gradient(180deg, rgba(9,9,11,0.05) 0%, rgba(9,9,11,0.2) 55%, rgba(9,9,11,0.95) 100%)',
        'cinema-radial':
          'radial-gradient(ellipse 80% 50% at 50% -15%, rgba(229, 9, 20, 0.16), transparent 65%)',
        'gold-radial':
          'radial-gradient(ellipse 60% 40% at 85% 10%, rgba(229, 169, 60, 0.1), transparent 60%)',
      },
      boxShadow: {
        'cinema-card': '0 10px 30px -12px rgba(0, 0, 0, 0.75)',
        'cinema-glow-red': '0 0 28px -6px rgba(229, 9, 20, 0.45)',
        'cinema-glow-gold': '0 0 24px -6px rgba(229, 169, 60, 0.35)',
        'cinema-nav': '0 8px 32px rgba(0, 0, 0, 0.55)',
      },
      borderRadius: {
        cinema: '0.875rem',
      },
      animation: {
        shimmer: 'shimmer 1.8s ease-in-out infinite',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'slide-up': 'slideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.9' },
        },
      },
    },
  },
  plugins: [],
};
