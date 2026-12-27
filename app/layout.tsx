import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "./components/layout/Navbar.component";
import Footer from "./components/layout/Footer.component";
import CartProvider from "./components/providers/CartProvider.component";
import SessionProvider from "./components/providers/SessionProvider.component";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "ZonaCómic | Tienda de cómics",
    template: "%s | ZonaCómic",
  },
  description: "Curaduría selecta de novelas gráficas y cómics premium.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-MX" className="scroll-smooth" data-scroll-behavior="smooth">
      <body
        className={`${inter.className} bg-[#FDFDFA] text-slate-900 antialiased selection:bg-indigo-100`}
      >
        <SessionProvider>
          <CartProvider>
            <Navbar />
            <main className="min-h-screen">{children}</main>
            <Footer />
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
