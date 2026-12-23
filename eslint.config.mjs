import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", ".local/**", ".vercel/**", "out/**", "build/**", "public/**", "next-env.d.ts"] },
  ...coreWebVitals,
  ...typescript,
  {
    rules: {
      // Reported, but not blocking: these effects load or reset data on purpose.
      "react-hooks/set-state-in-effect": "warn",
      // A leading underscore marks a value that is left out intentionally.
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
];

export default config;
