import { HeroSection, ServicesSection, FeaturedProjects, CalculatorSection, AboutSection, ContactSection, ScrollStage } from "@/components";
import PageReady from "@/components/layout/PageReady";
import SoftBackground from "@/components/layout/SoftBackground";
import JsonLd from "@/components/seo/JsonLd";
import { profileSchema, servicesSchema } from "@/lib/seo/structuredData";

export const revalidate = 86400;
const HomePage = () => {
  return (
    <>
      <section hidden aria-hidden="true">
        <JsonLd data={profileSchema()}/>
        <JsonLd data={servicesSchema()}/>
      </section>
      <HeroSection/>
      <div data-hero-cover className="relative isolate z-2">
        <SoftBackground held/>
        <ScrollStage>
          <AboutSection/>
          <ServicesSection/>
        </ScrollStage>
        <FeaturedProjects/>
        {/* <SharedApis/> */}
        <div className="pb-15 tablet:pb-20">
          <ScrollStage direction="vertical">
            <CalculatorSection/>
            <ContactSection/>
          </ScrollStage>
        </div>
      </div>
      <PageReady/>
    </>
  );
};
export default HomePage;