import type { FC } from "react";
import CallButton from "@/components/layout/call/CallButton";
import DrawnLink from "@/components/buttons/DrawnLink";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF, CONTACT_SECTION_ID, OLD_CONTACT_SECTION_ID } from "@/types/contact";
import { REPLY_WITHIN_HOURS } from "@/types/lead";
import CopyContact from "./CopyContact";
import QuestionForm from "./QuestionForm";

const SECTION = [
  "relative grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-x-[clamp(30px,6vw,100px)] gap-y-12.5 overflow-hidden bg-ink px-side",
  "pt-[clamp(80px,9vw,140px)] pb-15 font-text leading-normal tracking-normal text-paper max-mid:grid-cols-[minmax(0,1fr)]",
].join(" ");
const QuestionSection: FC = () => (
  <section id={CONTACT_SECTION_ID} data-surface="dark" aria-labelledby="question-title" className={SECTION}>
    <span id={OLD_CONTACT_SECTION_ID} className="absolute top-0"/>
    <h2 id="question-title" className="col-span-full font-heading text-h2/[1] font-semibold tracking-heading text-paper">
      Máte dotaz?
    </h2>
    <QuestionForm/>
    <div className="grid content-start gap-2 text-[20px]">
      <p className="max-w-[30em] text-[20px]/[1.5] text-paper">
        Zavolejte nebo napište, ozvu se do {REPLY_WITHIN_HOURS} hodin. Kalkulaci mi pošlete rovnou{" "}
        <DrawnLink href="/#kalkulacka">z kalkulačky</DrawnLink>.
      </p>
      <CopyContact text={CONTACT_PHONE} value={CONTACT_PHONE.replace(/\s/g, "")} href={CONTACT_PHONE_HREF}/>
      <CopyContact text={CONTACT_EMAIL} value={CONTACT_EMAIL} href={`mailto:${CONTACT_EMAIL}`}/>
      <div className="mt-3"><CallButton>Domluvit hovor</CallButton></div>
    </div>
  </section>
);
export default QuestionSection;