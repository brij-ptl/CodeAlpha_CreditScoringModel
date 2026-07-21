import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinSphere",
  icons: {
    icon: "/favicon.ico"
  },
  description:
    "Intelligent credit scoring, financial analytics, and AI-powered financial coaching. Predict your credit score, understand your risk, and build your financial future.",
  keywords: [
    "credit score",
    "financial analytics",
    "AI",
    "fintech",
    "credit scoring",
    "financial health",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--color-platinum)] text-[var(--color-deep-navy)]">
        {children}
      </body>
    </html>
  );
}
