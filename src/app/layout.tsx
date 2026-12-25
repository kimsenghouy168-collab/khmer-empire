import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ចក្រភពខ្មែរ — KHMER EMPIRE (802–1431 CE)",
  description:
    "An interactive 3D digital museum journey through the Khmer Empire, featuring real-time GPU sandstone particles, refractive Angkor relics, the Mandala gateway, and monumental particle sculptures.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Inter:wght@300;400;500&family=Noto+Serif+Khmer:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#070807] text-[#eadbc2] antialiased selection:bg-[#d6ab62]/30 selection:text-[#f5e7ce]">
        {children}
      </body>
    </html>
  );
}
