import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Limitless Merch",
  description: "Pre-order exclusive made-on-demand merchandise.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <CartProvider>
          <div className="sticky top-0 z-50 w-full bg-sage text-background text-sm py-2 px-4 text-center tracking-wider uppercase font-medium">
            All items are made on-demand. Pre-orders close on June 21, 2026. Fulfillment begins on July 1, 2026.
          </div>
          <div className="flex-1 flex flex-col">
            {children}
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
