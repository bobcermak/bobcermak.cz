import { CalculatorSection, ContactSection, HeroSection } from "@/components";
import PageReady from "@/components/layout/PageReady";
import AboutSection from "@/components/layout/home/AboutSection";
import BenefitsSection from "@/components/layout/home/BenefitsSection";
import CaseStudySection from "@/components/layout/home/CaseStudySection";
import FiguresRow from "@/components/layout/home/FiguresRow";
import HomeStage from "@/components/layout/home/HomeStage";
import PlansSection from "@/components/layout/home/PlansSection";
import PricesSection from "@/components/layout/home/PricesSection";
import ProjectsSection from "@/components/layout/home/ProjectsSection";
import QuestionsSection from "@/components/layout/home/QuestionsSection";
import ServicesSection from "@/components/layout/home/ServicesSection";
import StepsSection from "@/components/layout/home/StepsSection";
import VouchersSection from "@/components/layout/home/VouchersSection";
import WebCheckSection from "@/components/layout/home/WebCheckSection";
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
      <HomeStage>
        <ServicesSection/>
        <FiguresRow/>
        <ProjectsSection/>
        <PlansSection/>
        <BenefitsSection/>
        <StepsSection/>
        <CaseStudySection/>
        <WebCheckSection/>
        <PricesSection/>
        <CalculatorSection/>
        <VouchersSection/>
        <QuestionsSection/>
        <AboutSection/>
        <div id="kontakt" className="pb-15 tablet:pb-20">
          <ContactSection/>
        </div>
      </HomeStage>
      <PageReady/>
    </>
  );
};
export default HomePage;