/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#1a1a2e',
        surface: '#16213e',
        accent: '#0f3460',
        primary: '#e94560',
        success: '#4ecca3',
        warning: '#e67e22',
        info: '#3498db',
      },
    },
  },
  plugins: [],
}
