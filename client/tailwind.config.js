/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    colors: {
      inherit: 'inherit',
      current: 'currentColor',
      transparent: 'transparent',
      primary: {
        50: '#EEF2F7',
        100: '#D9E2EE',
        200: '#B3C5DC',
        500: '#2F5486',
        600: '#264773',
        700: '#1E3A5F',
        800: '#172D4A',
        900: '#0F1F34',
      },
      neutral: {
        0: '#FFFFFF',
        50: '#F6F7F9',
        100: '#EDEFF3',
        200: '#DDE1E8',
        300: '#C3CAD4',
        500: '#6B7685',
        600: '#4F5A69',
        700: '#3A4452',
        900: '#1B222C',
      },
      success: {
        50: '#EAF4EE',
        600: '#2F7D5B',
        700: '#256348',
      },
      warning: {
        50: '#FBF3E4',
        600: '#A8731A',
        700: '#865B14',
      },
      danger: {
        50: '#FAECEA',
        600: '#B4443C',
        700: '#8F342E',
      },
    },
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
