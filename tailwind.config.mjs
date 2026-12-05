/** Design-Tokens Joe Laredo Studio (Brandbook). Wird in src/styles/global.css per @config geladen. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,ts,md}'],
  theme: {
    extend: {
      colors: {
        asphalt: '#141210', // Hintergrund
        bone: '#E8DFCC', // Text
        gold: '#E6A92B', // Akzent, Buttons (Camel Gold)
        oxblood: '#7C241D', // zweiter Akzent, Hover
        dusk: '#33465F', // Flächen
        khaki: '#9A8863', // gedämpfter Text
      },
      fontFamily: {
        // TODO(Lars): Basement Grotesque als WOFF2 nach /public/fonts legen, dann greift sie automatisch.
        display: ['"Basement Grotesque"', '"Inter Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
};
