/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        spring: {
          light: '#FFF5E6',
          DEFAULT: '#FFD700',
          dark: '#FFA500',
        },
        summer: {
          light: '#E6F3FF',
          DEFAULT: '#87CEEB',
          dark: '#4169E1',
        },
        autumn: {
          light: '#FFF0E6',
          DEFAULT: '#CD853F',
          dark: '#8B4513',
        },
        winter: {
          light: '#F0F0FF',
          DEFAULT: '#FFFFFF',
          dark: '#2F4F4F',
        },
      },
    },
  },
  plugins: [],
}
