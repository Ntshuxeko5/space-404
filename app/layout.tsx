import type { Metadata } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";
import Header from './components/Header';
import Footer from './components/Footer';

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: '--font-playfair',
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: '--font-montserrat',
});

export const metadata: Metadata = {
  title: "SPACE 404 — Considered Essentials",
  description: "Modern streetwear and considered essentials by SPACE 404.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${montserrat.variable} flex min-h-screen flex-col bg-background font-sans text-foreground antialiased`}>
        <Header />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
