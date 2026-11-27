import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Z-Sports Centre",
  description: "Your home for football updates, clubs, and competitions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
