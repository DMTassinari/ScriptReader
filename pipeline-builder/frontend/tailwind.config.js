/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0f1117',
        surface: '#1a1d27',
        panel: '#21253a',
        border: '#2d3250',
        accent: '#6c63ff',
        'accent-hover': '#8a84ff',
        success: '#22c55e',
        warning: '#f59e0b',
        error: '#ef4444',
      },
    },
  },
  plugins: [],
};
