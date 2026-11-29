import { PricingCards } from "@/components/marketing/PricingCards";
import { ComparisonTable, FaqAccordion } from "@/components/marketing/PricingExtras";
import { CTABanner } from "@/components/marketing/CTABanner";
import { getPlans } from "@/lib/plans";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — VPS Hosting Plans",
  description:
    "Choose from 5 VPS hosting plans starting at Rp 99.000/month. NVMe SSD, DDoS protection, 99.99% uptime SLA.",
};

export const revalidate = 60;

export default async function PricingPage() {
  const plans = await getPlans();

  return (
    <div className="min-h-screen pt-10">
      <PricingCards plans={plans} />
      <ComparisonTable />
      <FaqAccordion />
      <CTABanner />
    </div>
  );
}
