import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudentOS",
  description: "A modern student productivity toolkit for GPA, attendance, planning, and focus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
