import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sage: "#F2F8F3",
        forest: "#2E7D32",
        amberWatch: "#F59E0B",
        crimsonAlert: "#DC2626",
      },
    },
  },
  plugins: [],
} satisfies Config;
