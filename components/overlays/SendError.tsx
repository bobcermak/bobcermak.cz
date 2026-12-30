"use client";

import type { FC } from "react";
import StudioButton from "@/components/buttons/StudioButton";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/types/contact";
import Dialog from "./Dialog";

const LINK = "font-bold underline underline-offset-3 wrap-anywhere";
type SendErrorProps = {
  onClose: () => void;
  onRetry: () => void;
};
const SendError: FC<SendErrorProps> = ({ onClose, onRetry }) => (
  <Dialog kind="ball" labelledBy="send-error-title" onClose={onClose}>
    {(dismiss) => (
      <>
        <h2 id="send-error-title" className="pr-12 font-heading text-[length:clamp(28px,4vw,50px)]/[1.08] font-semibold tracking-heading">
          Nepodařilo se to <span className="box-decoration-clone bg-lime px-[0.08em]">odeslat</span>
        </h2>
        <p className="mt-4.5 mb-6 text-[19px]/[1.42] text-ink">
          Nic se neztratilo, vaše údaje zůstaly vyplněné. Zkuste to znovu, zavolejte na{" "}
          <a href={CONTACT_PHONE_HREF} className={`${LINK} whitespace-nowrap`}>{CONTACT_PHONE}</a>, nebo napište na{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>{CONTACT_EMAIL}</a>.
        </p>
        <StudioButton
          type="button"
          onClick={(event) => {
            dismiss(event);
            onRetry();
          }}
        >
          Zkusit znovu
        </StudioButton>
      </>
    )}
  </Dialog>
);
export default SendError;