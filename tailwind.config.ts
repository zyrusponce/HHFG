import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        hhfg: {
          forest: '#0E2C1D',
          pine: '#153B26',
          emerald: '#1C6B45',
          leaf: '#4E9A63',
          bamboo: '#7FB069',
          mint: '#A7D7B4',
          sunlit: '#CFE7C4',
          sage: '#D9E8DD',
          mist: '#EAF2EC',
          surface: '#FFFFFF',
          gold: '#C9A227',
          amber: '#F59E0B',
          crimson: '#DC2626',
          slate: '#64748B',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 1px 2px rgba(14, 44, 29, 0.05), 0 10px 28px -20px rgba(14, 44, 29, 0.45)',
        lift: '0 20px 44px -28px rgba(14, 44, 29, 0.6)',
      },
      letterSpacing: {
        label: '0.18em',
      },
      // Full 1% steps so fine-tuned brand opacities resolve in @apply and markup.
      opacity: Object.fromEntries(
        Array.from({ length: 101 }, (_, i) => [String(i), String(i / 100)]),
      ),
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fade: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        rise: 'rise 0.5s ease-out both',
        fade: 'fade 0.3s ease-out both',
      },
    },
  },
  plugins: [],
} satisfies Config;
