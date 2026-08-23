import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HarvestNet — Agri Intelligence Platform",
  description: "Data. Intelligence. Resilience. Empowering farmers with real-time insights for better decisions and stronger harvests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
