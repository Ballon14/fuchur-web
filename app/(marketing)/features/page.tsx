import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { DatacenterShowcase } from "@/components/marketing/DatacenterShowcase";
import { CTABanner } from "@/components/marketing/CTABanner";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Features — Next-Gen Cloud VPS Architecture",
  description:
    "Explore FuchurCloud enterprise NVMe SSDs, 100Gbps DDoS mitigation, Tier-3 Indonesia datacenters, and real-time server telemetry.",
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen pt-20">
      <FeatureGrid />
      <DatacenterShowcase />
      <CTABanner />
    </div>
  );
}
