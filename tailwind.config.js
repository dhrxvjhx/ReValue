import plugin from "tailwindcss/plugin";

// Design tokens from DESIGN.md: [light, dark]
const tokens = {
  surface: ["#f8faf6", "#191c1a"],
  "surface-container-lowest": ["#ffffff", "#2e312f"],
  "surface-container-low": ["#f2f4f0", "#232623"],
  "surface-container": ["#eceeeb", "#2e312f"],
  "surface-container-high": ["#e7e9e5", "#3a3d3a"],
  "surface-container-highest": ["#e1e3df", "#444743"],
  "on-surface": ["#191c1a", "#eceeeb"],
  "on-surface-variant": ["#43483f", "#c4c8bb"],
  outline: ["#74796e", "#8e9287"],
  "outline-variant": ["#c4c8bb", "#444743"],
  "inverse-surface": ["#2e312f", "#eceeeb"],
  "inverse-on-surface": ["#eff1ed", "#2e312f"],
  primary: ["#4d6245", "#b6cdaa"],
  "on-primary": ["#ffffff", "#0d2009"],
  secondary: ["#476733", "#c8eead"],
  "on-secondary": ["#ffffff", "#092100"],
  "secondary-container": ["#c8eead", "#364d24"],
  "on-secondary-container": ["#304e1e", "#c8eead"],
  error: ["#ba1a1a", "#ffb4ab"],
  "error-container": ["#ffdad6", "#93000a"],
  "on-error-container": ["#93000a", "#ffdad6"],
};

const rgb = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

const cssVars = (theme) =>
  Object.fromEntries(
    Object.entries(tokens).map(([name, pair]) => [`--${name}`, rgb(pair[theme])])
  );

const colors = Object.fromEntries(
  Object.keys(tokens).map((name) => [name, `rgb(var(--${name}) / <alpha-value>)`])
);

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // The only corner sizes in DESIGN.md
    borderRadius: {
      DEFAULT: "0.5rem",
      sm: "0.5rem",
      md: "1.5rem",
      xl: "2rem",
      full: "9999px",
    },
    extend: {
      colors: {
        ...colors,
        "secondary-fixed": "#c8eead",
        "on-secondary-fixed": "#092100",
      },
      fontFamily: {
        headline: ['"Plus Jakarta Sans"', "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
      boxShadow: {
        ambient: "0 8px 32px rgba(25, 28, 26, 0.06)",
      },
      keyframes: {
        fade: { from: { opacity: 0 } },
        enter: { from: { opacity: 0, transform: "translateY(8px)" } },
      },
      animation: {
        fade: "fade 200ms ease-out",
        enter: "enter 250ms cubic-bezier(0.16, 1, 0.3, 1)",
      },
      backgroundImage: {
        cta: "linear-gradient(135deg, #4d6245, #657b5c)",
        hero: "linear-gradient(135deg, #364d24, #4d6245)",
        charcoal: "linear-gradient(135deg, #2e312f, #304e1e)",
        progress: "linear-gradient(90deg, rgb(var(--primary)), rgb(var(--secondary)))",
      },
    },
  },
  plugins: [
    plugin(({ addBase }) =>
      addBase({
        ":root": { ...cssVars(0), colorScheme: "light" },
        ".dark": { ...cssVars(1), colorScheme: "dark" },
      })
    ),
  ],
};
