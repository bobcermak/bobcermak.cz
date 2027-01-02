"use client";

import type { FC } from "react";
import DrawnLink from "@/components/buttons/DrawnLink";
import StudioButton from "@/components/buttons/StudioButton";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/types/contact";
import Dialog from "./Dialog";

type SendErrorProps = {
  onClose: () => void;
  onRetry: () => void;
  again?: boolean;
};
const SendError: FC<SendErrorProps> = ({ onClose, onRetry, again }) => (
  <Dialog kind="ball" labelledBy="send-error-title" onClose={onClose}>
    {(dismiss) => (
      <>
        <h2 id="send-error-title" className="pr-12 font-heading text-[length:clamp(28px,4vw,50px)]/[1.08] font-semibold tracking-heading">
          Nepodařilo se to <span className="box-decoration-clone bg-lime px-[0.08em]">odeslat</span>
        </h2>
        <p className="mt-4.5 mb-6 text-[19px]/[1.42] text-ink">
          {again ? "Ani podruhé to nevyšlo. Obnovte stránku, výběr i e-mail v ní zůstanou. Nebo zavolejte na" : "Nic se neztratilo, vaše údaje zůstaly vyplněné. Zkuste to znovu, zavolejte na"}{" "}
          <DrawnLink href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</DrawnLink>, nebo napište na{" "}
          <DrawnLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</DrawnLink>.
        </p>
        <StudioButton
          type="button"
          onClick={(event) => {
            dismiss(event);
            onRetry();
          }}
        >
          {again ? "Obnovit stránku" : "Zkusit znovu"}
        </StudioButton>
      </>
    )}
  </Dialog>
);
export default SendError;