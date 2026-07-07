import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "var(--brand-color, #0f766e)" },
        "brand-secondary": { DEFAULT: "var(--brand-secondary-color, #f59e0b)" },
      },
    },
  },
  plugins: [],
};
export default config;
