import type { Metadata, Viewport } from "next";
import { Gaegu, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["600", "800"],
  variable: "--font-nunito",
});
const gaegu = Gaegu({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-gaegu",
});

export const metadata: Metadata = {
  title: "moneylog",
  description: "Sasa and Dova's little expense diary",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#ffe99a", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${nunito.variable} ${gaegu.variable}`}>
      <body>{children}</body>
    </html>
  );
}
