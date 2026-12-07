/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Source Sans 3', 'system-ui', 'sans-serif'],
      },
      colors: {
        matsu: {
          ink: '#1A1A1B',
          sun: '#D61C22',
          tagline: '#B85C63',
          surface: '#F8FAFC',
          raised: '#FFFFFF',
          muted: '#475569',
          primary: '#D61C22',
          'primary-hover': '#B0181D',
          secondary: '#0D9488',
          'secondary-hover': '#0F766E',
        },
        feedback: {
          success: { bg: '#F0FDFA', border: '#99F6E4', fg: '#0F766E' },
          warning: { bg: '#FFFBEB', border: '#FDE68A', fg: '#B45309' },
          error: { bg: '#FEF2F2', border: '#FECACA', fg: '#B0181D' },
          info: { bg: '#EFF6FF', border: '#BFDBFE', fg: '#1D4ED8' },
        },
      },
      borderRadius: {
        matsu: { sm: '4px', md: '8px', lg: '12px', xl: '16px' },
      },
      boxShadow: {
        'matsu-sm': '0 1px 2px rgba(26, 26, 27, 0.06)',
        'matsu-md': '0 4px 12px rgba(26, 26, 27, 0.08)',
      },
    },
  },
  plugins: [],
}