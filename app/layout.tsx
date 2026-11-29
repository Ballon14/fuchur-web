import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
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
    "Deploy lightning-fast VPS servers in Indonesia (Jakarta, Surabaya, Batam). NVMe SSD, 99.99% uptime, DDoS protection. Mulai Rp 99.000/bulan.",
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
      "Deploy lightning-fast VPS servers in Indonesia. NVMe SSD, 99.99% uptime, DDoS protection.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FuchurCloud — High-Performance VPS Hosting",
    description: "Deploy lightning-fast VPS servers in Indonesia.",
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
    <ClerkProvider
      signInUrl="/login"
      signUpUrl="/register"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      appearance={{
        variables: {
          colorPrimary: "#6366f1",
          colorPrimaryForeground: "#ffffff",
          colorNeutral: "#ffffff",
          colorBackground: "#0d1117",
          colorForeground: "#f1f5f9",
          colorMutedForeground: "#94a3b8",
          colorInput: "#070b14",
          colorInputForeground: "#f8fafc",
          colorBorder: "rgba(255,255,255,0.1)",
          borderRadius: "0.75rem",
        },
        elements: {
          card: "bg-[#0d1117]/90 border border-white/10 shadow-[0_0_50px_rgba(99,102,241,0.18)] backdrop-blur-xl",
          headerTitle: "text-white font-bold",
          headerSubtitle: "text-zinc-400",
          socialButtonsBlockButton:
            "bg-white/[0.04] border border-white/10 text-white hover:bg-white/[0.08]",
          formButtonPrimary:
            "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]",
          formFieldInput:
            "bg-white/[0.04] border border-white/10 text-white focus:border-indigo-500",
          footerActionLink: "text-indigo-400 hover:text-indigo-300",
        },
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.variable} font-sans antialiased`}>
          <Providers>{children}</Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
