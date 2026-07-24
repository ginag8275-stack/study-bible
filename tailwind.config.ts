import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        surface: 'var(--color-surface)',
        'surface-alt': 'var(--color-surface-alt)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          foreground: 'var(--color-primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--color-secondary)',
          foreground: 'var(--color-secondary-foreground)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          foreground: 'var(--color-accent-foreground)',
        },
        muted: {
          DEFAULT: 'var(--color-muted)',
          foreground: 'var(--color-muted-foreground)',
        },
        'text-verse': 'var(--color-text-verse)',
        'text-verse-num': 'var(--color-text-verse-num)',
        'text-heading': 'var(--color-text-heading)',
        'text-red': 'var(--color-text-red)',
        link: {
          DEFAULT: 'var(--color-link)',
          hover: 'var(--color-link-hover)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          focus: 'var(--color-border-focus)',
        },
        highlight: 'var(--color-highlight)',
        panel: 'var(--color-panel)',
        'source-citation': 'var(--color-source-citation)',
        destructive: {
          DEFAULT: 'var(--color-destructive)',
          foreground: 'var(--color-destructive-foreground)',
        },
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        overlay: 'var(--color-overlay)',
      },
      fontFamily: {
        serif: ["'Crimson Text'", 'Georgia', 'Times New Roman', 'serif'],
        sans: [
          "'Inter'",
          "'SF Pro Text'",
          '-apple-system',
          'BlinkMacSystemFont',
          "'Segoe UI'",
          'Roboto',
          "'Helvetica Neue'",
          'Arial',
          'sans-serif',
        ],
        mono: [
          "'JetBrains Mono'",
          "'SF Mono'",
          'Menlo',
          'Consolas',
          "'Courier New'",
          'monospace',
        ],
      },
      borderRadius: {
        sm: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
      },
      maxWidth: {
        reader: '42rem',
        study: '48rem',
        wide: '64rem',
        page: '80rem',
      },
      fontSize: {
        '2xs': ['0.75rem', { lineHeight: '1.5' }],
        xs: ['0.75rem', { lineHeight: '1.5' }],
        sm: ['0.875rem', { lineHeight: '1.5' }],
        base: ['1rem', { lineHeight: '1.75' }],
        lg: ['1.125rem', { lineHeight: '1.75' }],
        xl: ['1.25rem', { lineHeight: '1.6' }],
        '2xl': ['1.5rem', { lineHeight: '1.5' }],
        '3xl': ['1.875rem', { lineHeight: '1.4' }],
        '4xl': ['2.25rem', { lineHeight: '1.3' }],
      },
      boxShadow: {
        xs: '0 1px 2px rgba(27,42,74,0.04)',
        sm: '0 1px 3px rgba(27,42,74,0.06), 0 1px 2px rgba(27,42,74,0.04)',
        md: '0 4px 6px rgba(27,42,74,0.05), 0 2px 4px rgba(27,42,74,0.04)',
        lg: '0 10px 15px rgba(27,42,74,0.06), 0 4px 6px rgba(27,42,74,0.04)',
        xl: '0 20px 25px rgba(27,42,74,0.08), 0 8px 10px rgba(27,42,74,0.04)',
      },
      keyframes: {
        'slide-up': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'slide-up': 'slide-up 300ms ease-out',
        'fade-in': 'fade-in 200ms ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
