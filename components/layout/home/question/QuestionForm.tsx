"use client";

import { useCallback, useEffect, useRef, useState, type FC, type SubmitEvent } from "react";
import DrawnLink from "@/components/buttons/DrawnLink";
import StudioButton from "@/components/buttons/StudioButton";
import PromoClaim from "@/components/layout/PromoClaim";
import ConfirmSent from "@/components/overlays/ConfirmSent";
import SendError from "@/components/overlays/SendError";
import { submitContact } from "@/lib/actions/contact";
import { useKnownField } from "@/lib/knownContact";
import { shakeField } from "@/lib/motion/bubble";
import { drawFieldOutline } from "@/lib/motion/fieldOutline";
import { showPhone } from "@/lib/phone";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/types/contact";
import { formFailed } from "@/types/formState";
import { callWindowOf, DEFAULT_WINDOW, NAME_MAX, type CallWindow, type InquiryInput, type InquiryState } from "@/types/inquiry";
import { REPLY_WITHIN_HOURS } from "@/types/lead";
import { PROMO_PARAM } from "@/types/promo";
import CallWindowPicker from "./CallWindowPicker";
import ContactField from "./ContactField";
import MessageField from "./MessageField";
import { FIELD, LABEL } from "./styles";
import { useContactField } from "./useContactField";

const WAIT_MS = 20_000;
const FAILED = `Dotaz se nepodařilo odeslat. Zkuste to prosím znovu, zavolejte na ${CONTACT_PHONE}, nebo napište na ${CONTACT_EMAIL}.`;
// A lost connection or a silent server counts as a failure, so the form keeps its data
const send = async (input: InquiryInput): Promise<InquiryState> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<InquiryState>((resolve) => (timer = setTimeout(() => resolve(formFailed("send", FAILED)), WAIT_MS)));
  try {
    return await Promise.race([submitContact(input), late]);
  } catch {
    return formFailed("send", FAILED);
  } finally {
    clearTimeout(timer);
  }
};
const confirmation = ({ email, phone, callWindow }: InquiryInput, copied: boolean) => {
  if (phone) {
    const { when, between } = callWindowOf(callWindow);
    return [`Zavolám vám na ${showPhone(phone)}${when}, ve všední den mezi ${between}.`, "Předtím vám napíšu zprávu, jestli se den a hodina hodí."];
  }
  return [
    `Odpovím do ${REPLY_WITHIN_HOURS} hodin na ${email}.`,
    copied ? "Kopii dotazu máte v e-mailu." : "Kopie na e-mail neodešla, ozvu se i tak.",
  ];
};
const QuestionForm: FC = () => {
  const [name, setName, keepName] = useKnownField("name");
  const contact = useContactField();
  const [callWindow, setCallWindow] = useState<CallWindow>(DEFAULT_WINDOW);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({ contact: false, message: false });
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const [errorWindow, setErrorWindow] = useState(false);
  const [confirmed, setConfirmed] = useState<string[] | null>(null);
  const [sentCount, setSentCount] = useState(0);
  const openedAt = useRef(0);
  const attempt = useRef({ content: "", id: "" });
  const busy = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const contactError = errors.contact ? contact.error() : "";
  const messageError = errors.message && !message.trim() ? "Napište prosím pár vět, s čím můžu pomoct." : "";

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  const edit = useCallback((next: string) => {
    setMessage(next);
    setFailure("");
  }, []);
  const checkContact = useCallback(() => setErrors((current) => (current.contact ? current : { ...current, contact: true })), []);
  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy.current) return;
    const data = new FormData(event.currentTarget);
    const wrong = { contact: !!contact.error(), message: !message.trim() };
    setErrors(wrong);
    const first = wrong.contact ? contactRef.current : wrong.message ? messageRef.current : null;
    if (first) {
      shakeField(first);
      return first.focus();
    }
    const fields = {
      name: name.trim(),
      ...(contact.isPhone ? { phone: contact.phone, callWindow } : { email: contact.email }),
      message: message.trim(),
      promo: data.has(PROMO_PARAM),
    };
    const content = JSON.stringify(fields);
    if (attempt.current.content !== content) attempt.current = { content, id: crypto.randomUUID() };
    const input = { ...fields, id: attempt.current.id, company: String(data.get("company") ?? ""), elapsedMs: Date.now() - openedAt.current };
    busy.current = true;
    setSending(true);
    setFailure("");
    const state = await send(input);
    busy.current = false;
    setSending(false);
    if (state.status === "failed") {
      setFailure(state.message);
      setErrorWindow(state.kind === "send");
      return;
    }
    if (state.status !== "sent") return;
    keepName();
    contact.keep();
    attempt.current = { content: "", id: "" };
    setMessage("");
    setErrors({ contact: false, message: false });
    setSentCount((count) => count + 1);
    setConfirmed(confirmation(input, state.confirmationSent));
  };
  const refocus = () =>
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLButtonElement>("[type=submit]")?.focus({ preventScroll: true }));
  return (
    <>
      <form ref={formRef} onSubmit={submit} onInput={() => setFailure("")} noValidate data-clarity-mask="true" className="grid min-w-0 content-start gap-4.5 max-mid:pr-2.5 [&_div[role=alert]]:mt-0 [&_div[role=alert]]:min-h-0 [&_div[role=alert]]:pb-0">
        <input type="text" name="company" defaultValue="" readOnly tabIndex={-1} autoComplete="off" aria-hidden="true" data-lpignore="true" data-1p-ignore data-form-type="other" className="pointer-events-none absolute size-px opacity-0"/>
        <div className="text-ink empty:hidden [&>p]:bg-lime!"><PromoClaim/></div>
        <div>
          <label htmlFor="question-name" className={LABEL}>Jméno</label>
          <div className="relative mt-1.75">
            <input
              id="question-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={NAME_MAX}
              placeholder="Jan Novák"
              value={name}
              readOnly={sending}
              onChange={(event) => setName(event.target.value)}
              onFocus={(event) => drawFieldOutline(event.currentTarget)}
              onBlur={keepName}
              className={FIELD}
            />
          </div>
        </div>
        <div>
          <ContactField readOnly={sending} contact={contact} error={contactError} onCheck={checkContact} inputRef={contactRef}/>
          <CallWindowPicker open={contact.isPhone} value={callWindow} onChange={setCallWindow}/>
        </div>
        <MessageField readOnly={sending} value={message} onChange={edit} error={messageError} sentCount={sentCount} fieldRef={messageRef}/>
        {failure && <p role="alert" className="rounded-[0_18px_18px_18px] bg-paper px-4 py-3 text-[17px]/[1.4] font-bold text-error-text">{failure}</p>}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <StudioButton type="submit" variant="lime" busy={sending}>{sending ? "Odesílám" : "Poslat dotaz"}</StudioButton>
          <p className="text-[15px]/[1.5] text-on-dark-soft">
            Údaje použiju jen k odpovědi.{" "}
            <DrawnLink href="/zasady-ochrany-osobnich-udaju">Osobní údaje</DrawnLink>
          </p>
        </div>
        <p role="status" className="sr-only">{sending ? "Načítání" : ""}</p>
      </form>
      {confirmed && (
        <ConfirmSent
          lines={confirmed}
          onClose={() => {
            setConfirmed(null);
            refocus();
          }}
        />
      )}
      {errorWindow && (
        <SendError
          onClose={() => {
            setErrorWindow(false);
            refocus();
          }}
          onRetry={() => formRef.current?.requestSubmit()}
        />
      )}
    </>
  );
};
export default QuestionForm;