import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FuchurCloud — High-Performance VPS Hosting",
    template: "%s | FuchurCloud",
  },
  description:
    "Deploy lightning-fast VPS servers in 170+ locations. NVMe SSD, 99.99% uptime, DDoS protection. From $6.99/month.",
  keywords: [
    "VPS hosting",
    "cloud server",
    "virtual private server",
    "NVMe SSD",
    "cloud hosting",
  ],
  authors: [{ name: "FuchurCloud" }],
  creator: "FuchurCloud",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://fuchurcloud.com",
    siteName: "FuchurCloud",
    title: "FuchurCloud — High-Performance VPS Hosting",
    description:
      "Deploy lightning-fast VPS servers in 170+ locations. NVMe SSD, 99.99% uptime, DDoS protection.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FuchurCloud — High-Performance VPS Hosting",
    description: "Deploy lightning-fast VPS servers in 170+ locations.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
