import type { FC } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { VOUCHER_GIFT_HREF, VOUCHERS_HREF } from "@/types/voucher";
import TiltCard from "./TiltCard";
import VoucherTicket from "./VoucherTicket";

const PLACE = [
  "relative grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] items-center gap-[clamp(30px,5vw,90px)] overflow-hidden bg-fog",
  "px-side py-[clamp(70px,8vw,130px)] font-text tracking-normal text-ink max-mid:grid-cols-1",
].join(" ");
const VouchersSection: FC = () => (
  <section id="voucher" data-surface="light" className={PLACE}>
    <div>
      <h2 className="font-heading text-h2/none font-semibold tracking-heading">Dárkové vouchery</h2>
      <p className="mt-5.5 mb-7.5 max-w-[24em] text-[21px]/[1.42] text-ink">Navrhnu voucher vašemu podniku, nebo ho kupte ode mě a darujte někomu web, logo či aplikaci.</p>
      <div className="flex flex-wrap gap-2.5">
        <StudioButton href={VOUCHERS_HREF}>Voucher pro podnik</StudioButton>
        <StudioButton href={VOUCHER_GIFT_HREF} variant="line">Darovat někomu</StudioButton>
      </div>
    </div>
    <TiltCard href={VOUCHERS_HREF} label="Vouchery" className="aspect-[2.1/1]"><VoucherTicket/></TiltCard>
  </section>
);
export default VouchersSection;