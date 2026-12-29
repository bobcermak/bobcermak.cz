"use client";

import { useEffect, type FC } from "react";
import BrushText from "@/components/buttons/BrushText";
import SiteLink from "@/components/buttons/SiteLink";
import StudioButton from "@/components/buttons/StudioButton";
import NumberDrawing from "@/components/layout/status/NumberDrawing";
import StatusPage from "@/components/layout/status/StatusPage";
import { settleScroll } from "@/lib/lenis";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/types/contact";

type ErrorPageProps = {
  error: Error & { digest?: string };
  retry: () => void;
};
const ErrorPage: FC<ErrorPageProps> = ({ error, retry }) => {
  useEffect(() => {
    console.error(error);
    window.scrollTo({ top: 0, behavior: "instant" });
    settleScroll();
  }, [error]);
  return (
    <StatusPage
      title="Stránka spadla"
      lead="Zkuste to prosím znovu. Když to nepomůže, zavolejte mi nebo napište."
      drawing={<NumberDrawing/>}
    >
      <StudioButton type="button" onClick={() => retry()}>
        Zkusit znovu
      </StudioButton>
      <StudioButton href="/" variant="line">
        Na úvodní stránku
      </StudioButton>
      <div className="mt-2.5 flex flex-[0_0_100%] flex-wrap gap-x-8 text-[19px] font-semibold [--brush-paint:var(--color-paper)]">
        <SiteLink href={CONTACT_PHONE_HREF} className="inline-flex min-h-11 items-center">
          <BrushText>{CONTACT_PHONE}</BrushText>
        </SiteLink>
        <SiteLink href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center">
          <BrushText>{CONTACT_EMAIL}</BrushText>
        </SiteLink>
      </div>
    </StatusPage>
  );
};
export default ErrorPage;