import { Button, RevealSection } from "@/components";
import HeroEyebrow from "./HeroEyebrow";
import HeroLanyard from "./HeroLanyard";
import ScrollHint from "./ScrollHint";
import { type CSSProperties, type FC } from "react";
import { CALCULATOR_SECTION_ID } from "@/lib/calculator";

type HeroSectionProps = {
  eyebrow?: string,
  title?: string,
  subtitle?: string
};
const HeroSection: FC<HeroSectionProps> = ({ eyebrow, title = "Stavím weby a appky, které si na nic nehrajou.", subtitle = "Jsem full stack developer a pracuju s Next.js, React Native a Supabase. Udělám ti jednoduchý web i rezervační systém s vlastním CMS." }) => {
  return (
    <RevealSection scrollTrigger={false} id="hero" data-hero aria-label="Úvod" className="relative w-full overflow-hidden">
      <div className="pointer-events-none relative mx-auto flex min-h-[150dvh] w-container flex-col justify-start pt-44 stablet:pt-48 tablet:min-h-dvh tablet:justify-center tablet:pt-0 laptop:w-section">
        <div className="pointer-events-none tablet:pointer-events-auto backdrop-blur-md tablet:backdrop-blur-none bg-white/10 tablet:bg-transparent z-10 tablet:z-auto w-fit py-10 px-5 tablet:p-0 rounded-[20px] tablet:rounded-none">
          <header className="pointer-events-none tablet:pointer-events-auto">
            <HeroEyebrow text={eyebrow}/>
            <h1
              style={{ "--reveal-delay": "0.12s" } as CSSProperties}
              className="hero-reveal hero-reveal--text pointer-events-none relative max-w-[15ch] text-[clamp(2.5rem,6vw,4rem)] min-[1700px]:text-[5rem] font-bold leading-[1.02] tracking-[-0.03em] text-ink"
            >
              <span className="pointer-events-none">{title}</span>
            </h1>
            <p style={{ "--reveal-delay": "0.24s" } as CSSProperties} className="hero-reveal hero-reveal--text pointer-events-none relative mt-4 max-w-[52ch] text-sub leading-relaxed text-text-2 tablet:max-w-88 laptop:max-w-120">
              <span className="pointer-events-none">{subtitle}</span>
            </p>
          </header>
          <div
            style={{ "--reveal-delay": "0.36s" } as CSSProperties}
            className="hero-reveal pointer-events-auto relative z-30 mt-8 flex flex-col items-stretch gap-2 tablet:flex-row tablet:items-center"
          >
            <Button className="flex" href={`#${CALCULATOR_SECTION_ID}`} ariaLabel="Spočítat cenu projektu">
              <span className="whitespace-nowrap">
                Spočítat cenu <span className="hidden phone:inline">projektu</span>
              </span>
            </Button>
            <Button href="/projekty" variant="secondary" isArrow={false} ariaLabel="Moje projekty">
              Moje projekty
            </Button>
          </div>
        </div>
        <span className="pointer-events-none absolute bottom-36 laptop:right-5 min-[1400px]:-right-4 min-[1500px]:right-20 desktop:-right-25 min-[1700px]:right-10 xldesktop:right-25 z-0 hidden text-eyebrow font-medium uppercase tracking-[0.14em] text-text-3 laptop:block motion-safe:animate-[floatUp_1.2s_cubic-bezier(.2,.8,.25,1)_1s_both]">
          <span className="mr-1 inline-block motion-safe:animate-bounce">↑</span>Chyť kartu a zatahej
        </span>
      </div>
      <HeroLanyard/>
      <ScrollHint/>
    </RevealSection>
  );
};
export default HeroSection;