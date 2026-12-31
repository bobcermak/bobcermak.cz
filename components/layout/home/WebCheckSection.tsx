import type { FC } from "react";
import WebCheckForm from "./WebCheckForm";

const PLACE = "relative isolate grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-end gap-x-[clamp(30px,6vw,100px)] gap-y-7.5 bg-lime px-side py-[clamp(70px,8vw,130px)] font-text tracking-normal text-ink max-mid:grid-cols-1";
const WebCheckSection: FC = () => (
  <section id="lupa" data-surface="lime" className={PLACE}>
    <div>
      <h2 className="font-heading text-[clamp(34px,5vw,84px)]/[1.08] font-semibold tracking-heading">
        Máte už web? Podívejte se na něj <span className="rounded-[0.6em] bg-paper px-[0.22em] pb-[0.06em]">lupou</span>
      </h2>
      <p className="mt-5 max-w-[27em] text-[18px]/[1.5] text-ink">Za chvíli víte, co na něm funguje a co lidi odradí. Zdarma a bez registrace.</p>
    </div>
    <WebCheckForm/>
  </section>
);
export default WebCheckSection;