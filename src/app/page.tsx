import { HomeMotionProvider } from "@/components/home/motion-provider";
import { CategoriesSection, FeaturedServicesSection, HowWedPlanWorksSection, WhyWedPlanSection } from "@/components/home/sections";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { Hero } from "@/components/home/hero";

export default function Home() {
  return (
    <HomeMotionProvider>
      <SiteNavbar />
      <main>
        <Hero />
        <CategoriesSection />
        <FeaturedServicesSection />
        <WhyWedPlanSection />
        <HowWedPlanWorksSection />
      </main>
      <SiteFooter />
    </HomeMotionProvider>
  );
}
