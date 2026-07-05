import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { brand: { DEFAULT: "var(--brand-color, #0f766e)" } } } },
  plugins: [],
};
export default config;
