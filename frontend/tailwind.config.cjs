/** @type {import('tailwindcss').Config} */

module.exports = {

  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],

  darkMode: 'class',

  theme: {

    extend: {

      fontFamily: {

        sans: ['Inter', 'system-ui', 'sans-serif'],

        display: ['Fraunces', 'Georgia', 'serif']

      },

      colors: {

        brand: {

          DEFAULT: '#915F08',

          light: '#faf6f0',

          muted: '#c4a574',

          dark: '#5c3d1e',

          ink: '#1a1a1a'

        },

        surface: {

          page: '#f4f6f9',

          cream: '#faf8f5',

          card: '#ffffff',

          input: '#f0f2f9',

          muted: '#f0f4f8',

          peach: '#fff5eb'

        },

        navy: {

          DEFAULT: '#1e293b',

          deep: '#0f172a'

        },

        accent: {

          orange: '#f2994a',

          teal: '#0d9488',

          blue: '#3b82f6'

        },

        primary: {

          DEFAULT: '#915F08',

          foreground: '#ffffff'

        },

        success: {

          DEFAULT: '#16a34a'

        },

        warning: {

          DEFAULT: '#d97706'

        }

      },

      boxShadow: {

        stitch: '0 4px 24px rgba(15, 23, 42, 0.06)',

        card: '0 1px 3px rgba(15, 23, 42, 0.08)'

      }

    }

  },

  plugins: []

};


