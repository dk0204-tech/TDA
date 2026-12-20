/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#08090C',
        surface: {
          DEFAULT: '#101218',
          secondary: '#151923',
          elevated: '#1A202B',
        },
        copy: {
          DEFAULT: '#F3F4F6',
          secondary: '#9299A7',
          muted: '#626B7B',
        },
        accent: {
          DEFAULT: '#A78BFA',
          cyan: '#67E8F9',
          success: '#34D399',
          warning: '#FBBF24',
          error: '#FB7185',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: '14px',
        panel: '16px',
      },
      boxShadow: {
        panel: '0 18px 50px -30px rgba(0, 0, 0, 0.9)',
        glow: '0 0 40px -16px rgba(167, 139, 250, 0.55)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        sweep: {
          '0%': { transform: 'translateX(-100%)' },
          '55%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(100%)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.45' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.8s linear infinite',
        sweep: 'sweep 2.6s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
