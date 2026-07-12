import type { Config } from "tailwindcss";

// ─── Loomstay "Harbour Grove" design tokens ─────────────────────────────────
// The product palette mirrors the approved marketing website (/website).
// Legacy utility families are re-tuned so existing markup harmonises:
//   slate   → warm grey-green neutrals (Warm Ivory → Dark Ink)
//   sky     → Coastal Navy tints (in-progress / informational)
//   emerald → Success Green (resolved / healthy)
//   red     → Error Red (errors, overdue, destructive)
//   amber   → Soft Amber (due soon / warnings)
//   violet  → Muted Olive (guide, secondary categories)
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Hotel accent (guest surfaces only). Defaults to Deep Forest.
        brand: { DEFAULT: "var(--brand-color, #173D37)" },
        "brand-secondary": { DEFAULT: "var(--brand-secondary-color, #66745B)" },
        forest: {
          DEFAULT: "#173D37",
          50: "#EBF2EF", 100: "#D8E6E0", 200: "#B5CFC6", 300: "#8CB2A6",
          400: "#5D8F80", 500: "#2F645A", 600: "#1F4B43", 700: "#173D37",
          800: "#102B27", 900: "#0B1F1C",
        },
        navy: { DEFAULT: "#18344A", light: "#24455E", deep: "#12293B" },
        olive: { DEFAULT: "#66745B" },
        ivory: { DEFAULT: "#FFFEFA" },
        cream: { DEFAULT: "#F6F3EB" },
        mint: { DEFAULT: "#D8EEE6", deep: "#7FB8A4" },
        mist: { DEFAULT: "#DDE3DE" },
        ink: { DEFAULT: "#172A28" },
        terracotta: {
          DEFAULT: "#D9825B",
          50: "#FBF1EC", 100: "#F6E1D6", 200: "#EEC5B0", 300: "#E4A385",
          400: "#DE9270", 500: "#D9825B", 600: "#BC6640", 700: "#965032",
          800: "#733E27", 900: "#58301F",
        },
        slate: {
          50: "#F8F6F0", 100: "#F1EEE5", 200: "#DDE3DE", 300: "#C3CCC6",
          400: "#8A968F", 500: "#687873", 600: "#52615C", 700: "#3E4C47",
          800: "#2A3835", 900: "#172A28", 950: "#101D1B",
        },
        sky: {
          50: "#EEF3F7", 100: "#DCE7EF", 200: "#C0D3E1", 300: "#93B0C6",
          400: "#5E88A6", 500: "#3E6784", 600: "#2C4F68", 700: "#18344A",
          800: "#132A3C", 900: "#0F2230", 950: "#0A1822",
        },
        emerald: {
          50: "#EDF5F1", 100: "#DCEDE5", 200: "#BFDFD2", 300: "#93C4B1",
          400: "#6BAA93", 500: "#4F917B", 600: "#3E7767", 700: "#345F53",
          800: "#2B4B42", 900: "#233C36", 950: "#182B26",
        },
        red: {
          50: "#F9EFEE", 100: "#F3DFDD", 200: "#E6C2BF", 300: "#D49B96",
          400: "#C57A72", 500: "#B75D56", 600: "#9E4A44", 700: "#7F3B36",
          800: "#632E2A", 900: "#4C2421", 950: "#3A1B19",
        },
        amber: {
          50: "#FAF4E6", 100: "#F4E7CD", 200: "#EAD2A4", 300: "#E1BC79",
          400: "#DCAF63", 500: "#D8A34E", 600: "#B98738", 700: "#936A2C",
          800: "#715222", 900: "#573F1B", 950: "#413014",
        },
        violet: {
          50: "#F1F3EE", 100: "#E4E8DE", 200: "#CCD3C2", 300: "#ABB69C",
          400: "#889579", 500: "#66745B", 600: "#525E49", 700: "#414A3A",
          800: "#333A2E", 900: "#282E24", 950: "#1E231B",
        },
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Georgia", "'Times New Roman'", "ui-serif", "serif"],
      },
      boxShadow: {
        lift: "0 8px 22px rgba(23, 61, 55, 0.13)",
        card: "0 1px 2px rgba(23, 42, 40, 0.05)",
      },
    },
  },
};

export default config;
