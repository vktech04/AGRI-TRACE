/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'dashboard': "url('/assets/dashboard/top_wrapper.jpg')",
        'trace': "url('/assets/dashboard/traceability.jpg')",
      }
    },
  },
  plugins: [],
}
