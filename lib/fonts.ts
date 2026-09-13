import { Alex_Brush, Barlow_Condensed, Source_Sans_3 } from "next/font/google";

export const displayFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const bodyFont = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

/** Handwriting-style font for typed digital signatures */
export const signatureFont = Alex_Brush({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-signature",
  display: "swap",
});
