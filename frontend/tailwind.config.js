/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Mona Sans Variable', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        bistro: {
          bg: '#F5F2EB',
          surface: '#FFFFFF',
          alt: '#EAE5DC',
          border: '#E0D9CD',
          ink: '#16201C',
          muted: '#64706A',
          matcha: '#1E6B52',
          matchaHover: '#175440',
          matchaSoft: '#E5F2EC',
          goldSoft: '#FEF3C7',
          goldInk: '#92400E',
        },
      },
    },
  },
  plugins: [],
}
