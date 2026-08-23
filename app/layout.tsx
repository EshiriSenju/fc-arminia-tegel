import type { Metadata } from "next";
import { displayFont, bodyFont } from "@/lib/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "F.C. Arminia Tegel 1977 e.V.",
    template: "%s | F.C. Arminia Tegel 1977 e.V.",
  },
  description:
    "F.C. Arminia Tegel 1977 e.V. – Dein Fußballverein in Tegel, Berlin. Gemeinschaft, Leidenschaft und Tradition seit 1977.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
