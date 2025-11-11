import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'Poppins', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif']
      },
      colors: {
        brand: {
          DEFAULT: '#FF66C4',
          foreground: '#FFFFFF',
          muted: '#FF8FD4',
          dark: '#E347A9'
        },
        cream: {
          DEFAULT: '#FFFef2'
        },
        sky: {
          light: '#D4F2F9',
          DEFAULT: '#A6E9F5',
          dark: '#5DC7DB'
        },
        leaf: {
          DEFAULT: '#6FCF97',
          dark: '#4EA86F'
        },
        ink: '#465F66'
      }
    }
  },
  plugins: []
};

export default config;

