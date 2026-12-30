"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { CheckIcon, WarningIcon } from "@phosphor-icons/react";
import Button from "@/components/buttons/Button";
import ConfirmSent from "@/components/overlays/ConfirmSent";
import SendError from "@/components/overlays/SendError";
import PromoClaim from "@/components/layout/PromoClaim";
import { submitContact } from "@/lib/actions/contact";
import { REPLY_WITHIN_HOURS } from "@/types/lead";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_TOPICS, DEFAULT_TOPIC, MESSAGE_MAX, type ContactTopic } from "@/types/contact";
import { FORM_IDLE, formFailed, type FormState } from "@/types/formState";

const FIELD = "w-full rounded-[10px] border border-border-mid bg-white px-4 py-3 text-[15px] text-ink outline-none transition-colors duration-250 placeholder:text-placeholder focus:border-ink";
const LABEL = "mb-1.5 block text-[13px] font-medium text-text-2";
// A lost connection counts as a failure, so the form keeps its data
const send = async (previous: FormState, data: FormData): Promise<FormState> => {
  try {
    return await submitContact(previous, data);
  } catch {
    return formFailed("send", `Dotaz se nepodařilo odeslat. Zkuste to prosím znovu, zavolejte na ${CONTACT_PHONE}, nebo napište na ${CONTACT_EMAIL}.`);
  }
};
const ContactForm = () => {
  //Hooks
  const [state, formAction, sending] = useActionState(send, FORM_IDLE);
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [topic, setTopic] = useState<ContactTopic>(DEFAULT_TOPIC);
  const [message, setMessage] = useState<string>("");
  const [gdpr, setGdpr] = useState<boolean>(false);
  const [dismissedState, setDismissedState] = useState<FormState | null>(null);
  const [windowState, setWindowState] = useState<FormState | null>(null);
  const openedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    data.set("elapsedMs", String(Date.now() - openedAt.current));
    startTransition(() => formAction(data));
  };
  const refocus = () =>
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLButtonElement>("[type=submit]")?.focus({ preventScroll: true }));
  const clearResult = () => setDismissedState(state);
  const shown = state !== dismissedState;
  const failure = state.status === "failed" && shown ? state : null;
  return (
    <>
      <form ref={formRef} onSubmit={submit} data-clarity-mask="true" className="flex flex-col gap-4" noValidate>
        <input
          type="text"
          name="company"
          defaultValue=""
          readOnly
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          data-lpignore="true"
          data-1p-ignore
          data-form-type="other"
          className="pointer-events-none absolute size-px opacity-0"
        />
        <PromoClaim/>
        <div className="grid grid-cols-1 gap-4 xphone:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className={LABEL}>
              Jméno
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Jak ti mám říkat?"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="contact-email" className={LABEL}>
              E-mail
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="tvůj@email.cz"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearResult();
              }}
              className={FIELD}
            />
          </div>
        </div>
        <fieldset className="min-w-0">
          <legend className={LABEL}>O co jde?</legend>
          <input type="hidden" name="topic" value={topic}/>
          <div className="flex flex-wrap gap-2">
            {CONTACT_TOPICS.map((item) => {
              const on = item === topic;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setTopic(item)}
                  className={`cursor-pointer rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors duration-250 ${
                    on
                      ? "border-ink bg-ink text-white"
                      : "border-border-mid text-text-2 hover:border-ink hover:text-ink active:border-ink active:text-ink"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div>
          <label htmlFor="contact-message" className={LABEL}>
            Zpráva
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={5}
            maxLength={MESSAGE_MAX}
            placeholder="S čím můžu pomoct? Pár vět stačí."
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              clearResult();
            }}
            className={`${FIELD} min-h-32 resize-y`}
          />
        </div>
        <label className="group flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-[1.45] text-text-3">
          <input
            type="checkbox"
            name="gdpr"
            checked={gdpr}
            onChange={(event) => {
              setGdpr(event.target.checked);
              clearResult();
            }}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-px grid size-[18px] flex-none place-items-center rounded-md border-2 transition-[background-color,border-color,box-shadow] duration-250 ease-[cubic-bezier(.2,.8,.25,1)] peer-focus-visible:ring-2 peer-focus-visible:ring-ink/25 ${
              gdpr
                ? "border-ink bg-ink text-white"
                : "border-muted-num bg-white group-hover:border-border-mid group-active:border-border-mid"
            }`}
          >
            {gdpr && <CheckIcon size={11} weight="bold"/>}
          </span>
          <span className="transition-colors duration-250 group-hover:text-text-2 group-active:text-text-2">
            Souhlasím se zpracováním kontaktních údajů za účelem odpovědi.
          </span>
        </label>
        {failure && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-[10px] border border-accent-peach-strong/50 bg-accent-peach-strong/12 px-3 py-2.5 text-[13px] font-medium leading-[1.45] text-ink"
          >
            <WarningIcon size={15} weight="fill" aria-hidden="true" className="mt-px flex-none text-accent-peach-strong"/>
            {failure.message}
          </p>
        )}
        <Button type="submit" wFull disabled={sending} ariaLabel="Odeslat zprávu" className="mt-1">
          {sending ? "Odesílám..." : "Odeslat zprávu"}
        </Button>
      </form>
      {state.status === "sent" && shown && (
        <ConfirmSent
          onClose={() => {
            clearResult();
            refocus();
          }}
          lines={[
            `Vaše zpráva dorazila. Ozvu se do ${REPLY_WITHIN_HOURS} hodin.`,
            state.confirmationSent
              ? `Kopii máte na ${email.trim()}.`
              : "Potvrzovací e-mail se nepodařilo odeslat, ozvu se i tak.",
          ]}
        />
      )}
      {failure?.kind === "send" && windowState !== state && (
        <SendError
          onClose={() => {
            setWindowState(state);
            refocus();
          }}
          onRetry={() => formRef.current?.requestSubmit()}
        />
      )}
    </>
  );
};
export default ContactForm;