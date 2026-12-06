/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      fontFamily: {
        lora: ["Lora", "serif"],
        montserrat: ["Montserrat", "sans-serif"],
        poppins: ["Poppins", "sans-serif"],
        roboto: ["Roboto", "sans-serif"],
        lato: ["Lato", "sans-serif"],
        merriweather: ["Merriweather", "serif"],
        playfair: ["Playfair Display", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },

      animation: {
        "pulse-soft":
          "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },

      boxShadow: {
        card: "0 2px 10px rgba(0, 0, 0, 0.06)",
        "card-hover": "0 8px 25px rgba(0, 0, 0, 0.10)",
      },

      borderRadius: {
        product: "14px",
      },
    },
  },

  plugins: [],
};