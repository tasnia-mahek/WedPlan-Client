import { DM_Sans, Libre_Baskerville } from "next/font/google";

export const serif = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-libre",
});

export const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
});