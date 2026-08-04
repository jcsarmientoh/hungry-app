import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "hungry. — Descubridor Gastronómico Hiperlocal",
  description: "Descubre qué hay cerca para comer ahora mismo en Chapinero, Bogotá.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
