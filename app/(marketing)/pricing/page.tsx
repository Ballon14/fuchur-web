import { PricingCards } from "@/components/marketing/PricingCards";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — VPS Hosting Plans",
  description: "Choose from 5 VPS hosting plans starting at $6.99/month. NVMe SSD, DDoS protection, 99.99% uptime SLA.",
};

// In production: revalidate from Supabase every 60s
export const revalidate = 60;

export default function PricingPage() {
  return (
    <div className="min-h-screen pt-10">
      <PricingCards />
    </div>
  );
}
