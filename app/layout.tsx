import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AutoShop AI",
  description:
    "AI-powered automotive assistant — decode VINs, look up diagnostic trouble codes, and check vehicle recalls instantly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="h-full bg-[#0a0a0a] text-gray-100 font-[family-name:var(--font-inter)]">
        {children}
      </body>
    </html>
  );
}
