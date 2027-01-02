import { useRef, type FC, type RefObject } from "react";
import DrawnLink from "@/components/buttons/DrawnLink";
import ErrorBubble from "@/components/forms/ErrorBubble";
import MailHint from "@/components/forms/MailHint";
import Starters from "@/components/forms/Starters";
import { useStarter, type Starter } from "@/components/forms/useStarter";
import { FIELD_LIGHT, LABEL } from "@/components/layout/home/question/styles";
import { drawFieldOutline } from "@/lib/motion/fieldOutline";
import { NOTE_MAX } from "@/types/calculation";
import type { NeedId } from "@/types/needs";
import DrawnBox from "./DrawnBox";
import { HELP, LEGEND } from "./styles";

const NOTE_LABELS: Partial<Record<NeedId, string>> = {
  kontrola: "Adresa webu, nebo co systém dělá",
  aplikace: "Co má aplikace umět a kdy se vám hodí hovor",
};
const NOTE_EXAMPLES: Partial<Record<NeedId, string>> = {
  kontrola: "vasefirma.cz, z telefonu nejde odeslat formulář",
  aplikace: "rezervace pro zákazníky, hovor nejlépe ve středu odpoledne",
  znacka: "máme kavárnu, líbí se nám ruční písmo, barvy necháme na vás",
  system: "poptávky nám chodí e-mailem a ztrácí se, chceme je na jednom místě",
  prodavat: "prodáváme keramiku, asi 30 druhů, fotky už máme",
};
const DATE_STARTER = { label: "Termín", text: "Potřebujeme to spustit do " };
const STARTERS: Starter[] = [
  DATE_STARTER,
  { label: "Mám starý web", text: "Náš současný web je na adrese " },
  { label: "Obor", text: "Podnikáme v oboru " },
  { label: "Líbí se mi", text: "Líbí se nám web " },
];
const NOTE_STARTERS: Partial<Record<NeedId, Starter[]>> = {
  kontrola: [{ label: "Adresa webu", text: "Web je na adrese " }, { label: "Co nefunguje", text: "Nefunguje nám " }],
  aplikace: [{ label: "Co má umět", text: "Aplikace má umět " }, { label: "Kdy volat", text: "Hovor se nám hodí " }, DATE_STARTER],
};
const BOX = [
  "origin-center [&>path:first-child]:fill-paper [&>path:first-child]:[transition:fill_0.2s] [input:checked~&>path:first-child]:fill-lime",
  "[transition:rotate_0.4s_var(--ease-jump),scale_0.4s_var(--ease-jump)] group-hover/consent:scale-115 group-hover/consent:-rotate-12",
  "motion-reduce:transition-none motion-reduce:group-hover/consent:scale-none motion-reduce:group-hover/consent:rotate-none",
].join(" ");

type SendStepProps = {
  need: NeedId;
  email: string;
  note: string;
  consent: boolean;
  errors: { email: string; consent: string };
  emailRef: RefObject<HTMLInputElement | null>;
  consentRef: RefObject<HTMLInputElement | null>;
  onEmail: (email: string) => void;
  onEmailLeave: () => void;
  onNote: (note: string) => void;
  onConsent: (consent: boolean) => void;
};
const SendStep: FC<SendStepProps> = ({ need, email, note, consent, errors, emailRef, consentRef, onEmail, onEmailLeave, onNote, onConsent }) => {
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const starter = useStarter({ fieldRef: noteRef, onChange: onNote });

  return (
    <div className="grid max-w-165 gap-4 [&_div[role=alert]]:mt-0 [&_div[role=alert]]:min-h-0 [&_div[role=alert]]:pb-0">
      <div>
        <h3 tabIndex={-1} data-part="send-title" className={LEGEND}>Kam se mám ozvat?</h3>
        <p data-part="send-help" className={`${HELP} mb-0!`}>Výběr i cenu už mám, nic znovu nevypisujete. Odesláním si nic neobjednáváte.</p>
      </div>
      <div data-part="send-email">
        <label htmlFor="calculator-email" className={LABEL}>E-mail</label>
        <div className="relative mt-1.75">
          <input
            ref={emailRef}
            id="calculator-email"
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={200}
            placeholder="jan@vasefirma.cz"
            value={email}
            onChange={(event) => onEmail(event.target.value)}
            onFocus={(event) => drawFieldOutline(event.currentTarget)}
            onBlur={onEmailLeave}
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby="calculator-email-error"
            className={FIELD_LIGHT}
          />
        </div>
        <MailHint
          value={email}
          surface="light"
          onFix={(next) => {
            onEmail(next);
            emailRef.current?.focus({ preventScroll: true });
          }}
        />
        <ErrorBubble id="calculator-email-error" text={errors.email}/>
      </div>
      <div data-part="send-note">
        <label htmlFor="calculator-note" className={LABEL}>{NOTE_LABELS[need] ?? "Poznámka, nepovinná"}</label>
        <div className="relative mt-1.75">
          <textarea
            ref={noteRef}
            id="calculator-note"
            maxLength={NOTE_MAX}
            placeholder={`Třeba: ${NOTE_EXAMPLES[need] ?? "jsme autoservis, současný web je na vasefirma.cz, spustit chceme na jaře"}`}
            value={note}
            onChange={(event) => onNote(event.target.value)}
            onKeyDown={starter.stop}
            onFocus={(event) => drawFieldOutline(event.currentTarget)}
            className={`${FIELD_LIGHT} block max-h-105 min-h-27.5 resize-y field-sizing-content`}
          />
        </div>
        <p className="mt-2 mb-1.5 text-[16px]/[1.4] text-ink">Začněte třeba takhle:</p>
        <Starters starters={NOTE_STARTERS[need] ?? STARTERS} surface="light" onPick={starter.write}/>
      </div>
      <div data-part="send-consent">
        <label className="group/consent relative flex cursor-pointer items-start gap-3.5 text-[17px]/[1.4] font-medium select-none has-[:focus-visible]:rounded-[12px_12px_12px_0] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-5 has-[:focus-visible]:outline-ink">
          <input
            ref={consentRef}
            type="checkbox"
            checked={consent}
            onChange={(event) => onConsent(event.target.checked)}
            aria-invalid={Boolean(errors.consent) || undefined}
            aria-describedby="calculator-consent-error"
            className="absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
          />
          <DrawnBox className={BOX}/>
          <span>Souhlasím se zpracováním e-mailu a poznámky, abyste mi mohl poslat kalkulaci a odpověď.</span>
        </label>
        <ErrorBubble id="calculator-consent-error" text={errors.consent}/>
        <div className="mt-2 ml-11 text-[16px]"><DrawnLink href="/zasady-ochrany-osobnich-udaju">Jak s údaji nakládám</DrawnLink></div>
      </div>
    </div>
  );
};
export default SendStep;