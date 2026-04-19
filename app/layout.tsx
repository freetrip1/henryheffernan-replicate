import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "3D Portfolio | 3D\u4e92\u52a8\u4f5c\u54c1\u96c6",
  description:
    "\u4e00\u4e2a3D\u4e92\u52a8\u4f5c\u54c1\u96c6\u7f51\u7ad9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable}`}>
      <body className="w-full h-full overflow-hidden">{children}</body>
    </html>
  );
}
