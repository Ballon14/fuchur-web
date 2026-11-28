import { ParticleBackground } from "@/components/marketing/ParticleBackground";
import { HeroSection } from "@/components/marketing/HeroSection";
import { StatsSection } from "@/components/marketing/StatsSection";
import { PricingCards } from "@/components/marketing/PricingCards";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { CTABanner } from "@/components/marketing/CTABanner";

export default function HomePage() {
  return (
    <div className="relative">
      <ParticleBackground />
      <HeroSection />
      <StatsSection />
      <FeatureGrid />
      <PricingCards />
      <CTABanner />
    </div>
  );
}
