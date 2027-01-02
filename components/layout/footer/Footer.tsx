import type { FC } from "react";
import BrushText from "@/components/buttons/BrushText";
import NavLink from "@/components/buttons/NavLink";
import SiteLink from "@/components/buttons/SiteLink";
import Icon from "@/components/icons/Icon";
import { BRAND_FULL_NAME } from "@/types/brand";
import { SOCIAL_LINKS } from "@/types/contact";
import { ARES_URL, BUSINESS_ICO, LEGAL_LINKS, SOURCE_REPO } from "@/types/legal";
import BackToTop from "./BackToTop";
import FooterFrame from "./FooterFrame";
import FooterMark from "./FooterMark";
import FooterWave from "./FooterWave";

const SOCIAL = [
  "group/social relative grid min-h-21 grid-cols-[76px_minmax(0,1fr)_32px] items-center gap-5.5 overflow-hidden rounded-[26px_26px_26px_0] pr-6.5",
  "max-mid:min-h-17.5 max-mid:grid-cols-[62px_minmax(0,1fr)_26px] max-mid:gap-3 max-mid:pr-5",
  "bg-[#1b1e18] font-heading text-[length:clamp(21px,1.9vw,30px)]/[1] font-semibold tracking-[-0.03em] text-paper",
  "[transition:color_0.3s,translate_0.45s_var(--ease-studio),scale_0.45s_var(--ease-studio)] motion-reduce:transition-none",
  "hover:-translate-x-3.5 hover:text-ink active:scale-98 active:text-ink motion-reduce:hover:translate-none motion-reduce:active:scale-none",
  "before:absolute before:inset-0 before:-translate-x-[102%] before:rounded-r-[99px] before:bg-lime",
  "before:[transition:translate_0.45s_cubic-bezier(0.3,0,0.1,1),border-radius_0.45s] motion-reduce:before:transition-none",
  "hover:before:translate-none hover:before:rounded-none active:before:translate-none active:before:rounded-none",
].join(" ");
const SOCIAL_ICON = [
  "relative [transition:color_0.3s,translate_0.45s_var(--ease-studio),scale_0.45s_var(--ease-studio),rotate_0.45s_var(--ease-studio)] motion-reduce:transition-none",
  "group-hover/social:text-ink group-active/social:text-ink",
  "motion-reduce:group-hover/social:translate-none motion-reduce:group-hover/social:scale-none motion-reduce:group-hover/social:rotate-none",
].join(" ");
const NETWORK = "h-21 w-19 px-5.5 py-6.25 text-lime group-hover/social:scale-114 group-hover/social:-rotate-8 max-mid:h-17.5 max-mid:w-15.5 max-mid:px-4.25 max-mid:py-5.25";
const ARROW = "size-7 justify-self-end text-[#8d9484] group-hover/social:translate-x-1 group-hover/social:-translate-y-1 group-hover/social:scale-115";
const LEGAL = [
  "grid grid-cols-[repeat(3,auto)] items-center justify-between gap-x-10 gap-y-4 pb-6.5",
  "max-mid:grid-cols-[minmax(0,1fr)] max-mid:justify-items-start max-mid:gap-3.5",
].join(" ");
const LEGAL_LINK = "[--hold-color:var(--color-lime)] inline-flex items-center font-medium text-on-dark";
const BOTTOM = [
  "grid grid-cols-[1fr_auto_1fr] items-center gap-4 pt-5.5 pb-7.5 *:last:justify-self-end",
  "max-mid:grid-cols-[minmax(0,1fr)] max-mid:justify-items-start max-mid:gap-2.5 max-mid:pt-5 max-mid:pb-6.5 max-mid:*:last:justify-self-start",
].join(" ");
const POWERED = [
  "col-start-2 inline-flex items-baseline py-2.5 font-orbitron text-[16px]/[1.5] font-normal whitespace-pre text-on-dark max-mid:col-start-1",
  "[transition:color_0.25s] hover:text-paper",
].join(" ");

const Footer: FC = () => (
  <FooterFrame
    className="overflow-x-clip bg-ink px-side pt-[clamp(40px,5vw,80px)] font-text text-[16px]/[1.5] font-normal tracking-normal text-on-dark-mute max-mid:pb-9"
  >
    <div className="flex items-end justify-between gap-10 pb-[clamp(36px,4.4vw,64px)] max-mid:flex-col max-mid:items-start">
      <FooterMark/>
      <nav aria-label="Sociální sítě" data-footer-row className="grid flex-[0_1_560px] gap-2.5 max-mid:w-full max-mid:flex-none">
        {SOCIAL_LINKS.map((link) => (
          <SiteLink key={link.icon} href={link.href} data-cursor-hold data-enter="slide" className={SOCIAL}>
            <Icon name={link.icon} stroke={2} className={`${SOCIAL_ICON} ${NETWORK}`}/>
            <span className="relative">{link.label}</span>
            <Icon name="arrow" stroke={2.6} className={`${SOCIAL_ICON} ${ARROW}`}/>
          </SiteLink>
        ))}
      </nav>
    </div>
    <div data-footer-row className={LEGAL}>
      <div data-enter="rise">
        <p className="text-[16px]/[1.5] text-balance text-inherit">
          © {new Date().getFullYear()} {BRAND_FULL_NAME}. Všechna práva vyhrazena
        </p>
        <p className="text-[14px]/[1.5] text-balance text-inherit">
          IČO{" "}
          <SiteLink href={ARES_URL} className={`${LEGAL_LINK} relative after:absolute after:-inset-x-2.5 after:-inset-y-3`}>
            <BrushText>{BUSINESS_ICO}</BrushText>
          </SiteLink>
        </p>
      </div>
      <nav aria-label="Právní informace" className="flex flex-wrap gap-x-8 max-mid:flex-col">
        {LEGAL_LINKS.map((link) => (
          <span key={link.href} data-enter="rise" className="inline-flex">
            <NavLink href={link.href} className={`${LEGAL_LINK} min-h-11`}>
              {link.label}
            </NavLink>
          </span>
        ))}
      </nav>
      <SiteLink href={SOURCE_REPO} data-enter="rise" className={`${LEGAL_LINK} min-h-11`}>
        <BrushText>tenhle web je open source ↗</BrushText>
      </SiteLink>
    </div>
    <FooterWave/>
    <div data-footer-row className={BOTTOM}>
      <SiteLink href="/" aria-label="powered by #BobČermák" data-enter="rise" className={POWERED}>
        powered by #<b className="font-outfit text-[20px]/[1.2] font-bold text-lime">Bob</b>Čermák
      </SiteLink>
      <div data-enter="pop"><BackToTop/></div>
    </div>
  </FooterFrame>
);
export default Footer;