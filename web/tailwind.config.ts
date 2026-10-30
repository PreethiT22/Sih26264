import type { Config } from 'tailwindcss';

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#1C2733',
        slate: '#52606D',
        canvas: '#EEF1F4',
        paper: '#FFFFFF',
        rule: '#D3DAE1',
        teal: {
          DEFAULT: '#1B5E73',
          hover: '#144656',
          light: '#E8F1F4',
          subtle: '#F2F7F9'
        },
        amber: {
          DEFAULT: '#B26A00',
          bg: '#FEF8EC',
          border: '#F5D6A0',
          text: '#8A4C00'
        },
        brick: {
          DEFAULT: '#A3362B',
          bg: '#FDF3F2',
          border: '#F5C2BE',
          text: '#82231A'
        },
        moss: {
          DEFAULT: '#2D7355',
          bg: '#F0F7F4',
          border: '#BEDDCF',
          text: '#1D553D'
        },
        bluegrey: {
          DEFAULT: '#4A6B82',
          bg: '#F2F6F9',
          border: '#C8D7E3',
          text: '#2F4C61'
        }
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace']
      },
      fontSize: {
        'micro': ['0.75rem', { lineHeight: '1rem' }],      // 12px
        'caption': ['0.8125rem', { lineHeight: '1.125rem' }], // 13px
        'body': ['0.875rem', { lineHeight: '1.25rem' }],     // 14px
        'subhead': ['1rem', { lineHeight: '1.5rem' }],       // 16px
        'title': ['1.25rem', { lineHeight: '1.75rem' }],     // 20px
        'display': ['1.625rem', { lineHeight: '2rem' }]      // 26px
      },
      borderRadius: {
        DEFAULT: '4px',
        sm: '2px',
        md: '4px',
        lg: '6px'
      }
    },
  },
  plugins: [],
} satisfies Config;
