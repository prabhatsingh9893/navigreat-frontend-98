const mint = {50:'#effff9',100:'#cefaee',200:'#9af7e0',300:'#69efcf',400:'#45dbb8',500:'#14aa8b',600:'#087c68',650:'#076855',655:'#075e50',700:'#075c4e',800:'#09463d',900:'#0a2825',950:'#061513'};
const charcoal = {950:'#050505',900:'#101010',850:'#141414',800:'#191919',700:'#303030',600:'#494949',500:'#878787',400:'#acacac',300:'#d4d4d4'};
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      colors: {
        'nav-navy': '#0f0c29',
        'nav-indigo': '#4f46e5',
        'nav-violet': '#7c3aed',
        'nav-accent': '#06b6d4',
        slate: { ...charcoal, 150:'#eee' },
        gray: { ...charcoal, 555:'#666', 650:'#444' },
        teal: mint, cyan: mint, blue: mint, sky: mint, indigo: mint,
      },
      boxShadow: {
        'glow-indigo': '0 0 40px rgba(99, 102, 241, 0.2)',
        'glow-violet': '0 0 40px rgba(139, 92, 246, 0.2)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 20px 60px rgba(0, 0, 0, 0.12)',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'shimmer': 'shimmer 3s linear infinite',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}