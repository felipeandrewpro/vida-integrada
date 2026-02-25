import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        petro: '#1a2e36',
        teal: '#4292a0',
        cyanAccent: '#22d3ee',
        emeraldAlert: '#10b981'
      },
      fontFamily: {
        jakarta: ['var(--font-plus-jakarta)', 'sans-serif'],
        outfit: ['var(--font-outfit)', 'sans-serif']
      },
      boxShadow: {
        glass: '0 8px 32px rgba(17, 29, 34, 0.35)'
      },
      backgroundImage: {
        aurora:
          'radial-gradient(circle at 20% 20%, rgba(66,146,160,0.45), transparent 30%), radial-gradient(circle at 80% 0%, rgba(34,211,238,0.2), transparent 25%), linear-gradient(135deg, #13242b 0%, #1a2e36 55%, #21424d 100%)'
      }
    }
  },
  plugins: []
};

export default config;
