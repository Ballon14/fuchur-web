import { ParticleBackground } from "@/components/marketing/ParticleBackground";
import { HeroSection } from "@/components/marketing/HeroSection";
import { StatsSection } from "@/components/marketing/StatsSection";
import { PricingCards } from "@/components/marketing/PricingCards";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { DatacenterShowcase } from "@/components/marketing/DatacenterShowcase";
import { TestimonialsSlider } from "@/components/marketing/TestimonialsSlider";
import { CTABanner } from "@/components/marketing/CTABanner";
import { getPlans } from "@/lib/plans";

export const revalidate = 60;

export default async function HomePage() {
  const plans = await getPlans();

  return (
    <div className="relative">
      <ParticleBackground />
      <HeroSection />
      <StatsSection />
      <FeatureGrid />
      <DatacenterShowcase />
      <PricingCards plans={plans} />
      <TestimonialsSlider />
      <CTABanner />
    </div>
  );
}
