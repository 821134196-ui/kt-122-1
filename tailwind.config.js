/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        wood: {
          50: "#FFF8E1",
          100: "#FFECB3",
          200: "#FFE082",
          300: "#FFD54F",
          400: "#FFCA28",
          500: "#8D6E63",
          600: "#6D4C41",
          700: "#5D4037",
          800: "#4E342E",
          900: "#3E2723",
        },
        warm: {
          orange: "#FF8A65",
          orangeDark: "#F4511E",
          cream: "#FFF8E1",
        },
        mint: {
          DEFAULT: "#81C784",
          dark: "#4CAF50",
        },
        tomato: {
          DEFAULT: "#E57373",
          dark: "#E53935",
        },
      },
      fontFamily: {
        display: ['"ZCOOL KuaiLe"', '"Ma Shan Zheng"', "cursive"],
        body: ['"Noto Sans SC"', '"PingFang SC"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px rgba(93, 64, 55, 0.15)",
        button: "0 4px 0 #5D4037, 0 6px 12px rgba(0,0,0,0.2)",
        buttonHover: "0 2px 0 #5D4037, 0 4px 8px rgba(0,0,0,0.2)",
      },
      animation: {
        "float-slow": "float 3s ease-in-out infinite",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
        "bounce-in": "bounceIn 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
        "fade-in": "fadeIn 0.4s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.7 },
        },
        bounceIn: {
          "0%": { transform: "scale(0.3)", opacity: 0 },
          "50%": { transform: "scale(1.05)" },
          "70%": { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
