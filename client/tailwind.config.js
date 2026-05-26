/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./pages/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#101418',
        panel: '#151b21',
        line: '#26313b',
        accent: '#19a974'
      }
    }
  },
  plugins: []
};
