import { FaqSection } from '@/components/Home/faq-section';
import { FeaturedHomeContent } from '@/components/Home/featured-home-content';
import { FinalCtaSection } from '@/components/Home/final-cta-section';
import { FounderSection } from '@/components/Home/founder-section';
import { HeroSection } from '@/components/Home/hero-section';
import { HomeBenefitsSection } from '@/components/Home/home-benefits-section';
import { ParentResourcesSection } from '@/components/Home/parent-resources-section';
import { WeeklyPlanSection } from '@/components/Home/weekly-plan-section';

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#FDFDFC] font-sans text-[#263238] antialiased selection:bg-[#2F7D7E]/20">
      <HeroSection />
      <main className="w-full">
        <WeeklyPlanSection />
        <HomeBenefitsSection />
        <ParentResourcesSection />
        <FeaturedHomeContent />
        <FounderSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
    </div>
  );
}
