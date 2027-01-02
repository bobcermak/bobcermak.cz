"use client";

import { useCallback, useEffect, useRef, useState, type FC, type SubmitEvent } from "react";
import DrawnLink from "@/components/buttons/DrawnLink";
import StudioButton from "@/components/buttons/StudioButton";
import Starters from "@/components/forms/Starters";
import { useStarter } from "@/components/forms/useStarter";
import ContactField from "@/components/layout/home/question/ContactField";
import { FIELD_LIGHT, LABEL } from "@/components/layout/home/question/styles";
import { useContactField } from "@/components/layout/home/question/useContactField";
import Dialog from "@/components/overlays/Dialog";
import { submitCall } from "@/lib/actions/call";
import { callPhrase, DAY_NAMES, dayOf, DEFAULT_TIME, offeredDays, SHORT_DAYS } from "@/lib/callSlots";
import { shakeField } from "@/lib/motion/bubble";
import { drawFieldOutline } from "@/lib/motion/fieldOutline";
import { showPhone } from "@/lib/phone";
import { sendInTime } from "@/lib/sendInTime";
import { CALL_STARTERS, CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/types/contact";
import { ABOUT_MAX } from "@/types/inquiry";
import SunSky from "./SunSky";

const FAILED = `Žádost o hovor se nepodařilo odeslat. Zkuste to prosím znovu, zavolejte na ${CONTACT_PHONE}, nebo napište na ${CONTACT_EMAIL}.`;
const BOX = "w-[min(1040px,calc(100vw-28px))] p-0 [&>button[data-closes]]:z-3 [&>button[data-closes]]:ring-2 [&>button[data-closes]]:ring-paper";
const LAYOUT = [
  "grid max-h-[calc(100dvh-28px)] grid-cols-[minmax(0,.92fr)_minmax(0,1fr)] overflow-x-hidden overflow-y-auto rounded-window",
  "max-mid:grid-cols-[minmax(0,1fr)]",
].join(" ");
const DAY = [
  "relative isolate grid cursor-pointer place-items-center gap-0.5 overflow-hidden rounded-[17px_17px_17px_0] border-2 border-ink px-1 py-3 max-mid:py-2",
  "[transition:rotate_0.4s_var(--ease-jump)] hover:rotate-2 motion-reduce:transition-none",
  "before:absolute before:inset-0 before:-z-1 before:bg-lime before:[clip-path:inset(100%_0_0_0)] before:[transition:clip-path_0.38s_cubic-bezier(0.5,0,0.2,1)] motion-reduce:before:transition-none",
  "hover:before:[clip-path:inset(72%_0_0_0)] has-checked:-rotate-3 has-checked:before:[clip-path:inset(0)]",
  "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink",
].join(" ");

type CallWindowProps = { onClose: () => void; onSent: (lines: string[]) => void };
const CallWindow: FC<CallWindowProps> = ({ onClose, onSent }) => {
  const [days, setDays] = useState(() => offeredDays());
  const [date, setDate] = useState(days[0]);
  const [time, setTime] = useState(DEFAULT_TIME);
  const [about, setAbout] = useState("");
  const contact = useContactField({ phoneOnly: true });
  const [wrongPhone, setWrongPhone] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");
  const openedAt = useRef(0);
  const attempt = useRef({ content: "", id: "" });
  const busy = useRef(false);
  const alive = useRef(true);
  const phoneRef = useRef<HTMLInputElement>(null);
  const aboutRef = useRef<HTMLInputElement>(null);
  const starter = useStarter({
    fieldRef: aboutRef,
    starters: CALL_STARTERS,
    read: () => aboutRef.current?.value ?? "",
    onChange: (next) => setAbout(next.slice(0, ABOUT_MAX)),
  });
  const checkPhone = useCallback(() => setWrongPhone(true), []);

  useEffect(() => {
    alive.current = true;
    openedAt.current = Date.now();
    return () => {
      alive.current = false;
    };
  }, []);
  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy.current) return;
    starter.stop();
    const data = new FormData(event.currentTarget);
    setWrongPhone(true);
    if (contact.error()) {
      if (phoneRef.current) shakeField(phoneRef.current);
      return phoneRef.current?.focus();
    }
    const fields = { phone: contact.phone, date, time, about: about.trim() };
    const content = JSON.stringify(fields);
    if (attempt.current.content !== content) attempt.current = { content, id: crypto.randomUUID() };
    const input = { ...fields, id: attempt.current.id, company: String(data.get("company") ?? ""), elapsedMs: Date.now() - openedAt.current };
    busy.current = true;
    setSending(true);
    setFailure("");
    const state = await sendInTime(() => submitCall(input), FAILED);
    busy.current = false;
    if (state.status === "sent") contact.keep();
    if (!alive.current) return;
    setSending(false);
    if (state.status === "failed") {
      const fresh = offeredDays();
      setDays(fresh);
      if (!fresh.includes(date)) setDate(fresh[0]);
      return setFailure(state.message);
    }
    onSent([
      `Zavolám ${callPhrase(date, time)} na ${showPhone(input.phone).replace(/ /g, "\u00a0")}.`,
      "Čas ještě potvrdím. Kdyby mi nevyšel, navrhnu vám jiný.",
    ]);
  };
  return (
    <Dialog kind="ring" labelledBy="call-title" className={BOX} onClose={onClose}>
      {() => (
        <div data-lenis-prevent className={LAYOUT}>
          <SunSky date={date} time={time} ring={`${date}|${contact.value}`} onTime={(next) => { setTime(next); setFailure(""); }}/>
          <form onSubmit={submit} onInput={() => setFailure("")} noValidate data-clarity-mask="true" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 p-[clamp(18px,3.4vw,46px)] max-mid:gap-3 [&_div[role=alert]]:mt-0 [&_div[role=alert]]:min-h-0 [&_div[role=alert]]:pb-0">
            <input type="text" name="company" defaultValue="" readOnly tabIndex={-1} autoComplete="off" aria-hidden="true" data-lpignore="true" data-1p-ignore data-form-type="other" className="pointer-events-none absolute size-px opacity-0"/>
            <h2 id="call-title" className="mt-6 font-heading text-[length:clamp(28px,3.4vw,46px)]/[1.08] font-semibold tracking-heading max-mid:mt-0">
              Domluvit hovor
            </h2>
            <p className="text-[18px] text-ink max-mid:text-[16.5px]">20 minut, nezávazně, ve všední dny od&nbsp;15:00 do&nbsp;20:00. Vyberte den a&nbsp;posuňte&nbsp;slunce.</p>
            <fieldset className="min-w-0">
              <legend className="sr-only">Den hovoru</legend>
              <div className="grid grid-cols-5 gap-2 max-mid:gap-1.5">
                {days.map((day) => {
                  const { day: number, month, weekday } = dayOf(day);
                  return (
                    <label key={day} className={DAY}>
                      <input
                        type="radio"
                        name="callDay"
                        value={day}
                        checked={day === date}
                        disabled={sending}
                        aria-label={`${DAY_NAMES[weekday]} ${number}. ${month}.`}
                        onChange={() => setDate(day)}
                        className="absolute inset-0 cursor-pointer opacity-0"
                      />
                      <b className="font-heading text-[22px]/[1.1] font-semibold tracking-heading max-mid:text-[19px]">{SHORT_DAYS[weekday]}</b>
                      <span className="text-[15px] font-semibold whitespace-nowrap max-mid:text-[14px]">{number}. {month}.</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <ContactField phoneOnly readOnly={sending} contact={contact} error={wrongPhone ? contact.error() : ""} onCheck={checkPhone} inputRef={phoneRef}/>
            <div>
              <label htmlFor="call-about" className={LABEL}>O čem si promluvíme (nepovinné)</label>
              <div className="relative mt-1.75">
                <input
                  ref={aboutRef}
                  id="call-about"
                  maxLength={ABOUT_MAX}
                  placeholder="Třeba: nový web pro kavárnu"
                  value={about}
                  readOnly={sending}
                  onChange={(event) => setAbout(event.target.value)}
                  onKeyDown={starter.stop}
                  onFocus={(event) => drawFieldOutline(event.currentTarget)}
                  className={FIELD_LIGHT}
                />
              </div>
              <p className="mt-2.5 mb-2 text-[16px] text-ink max-mid:sr-only">Začněte třeba takhle:</p>
              <div className="max-mid:mt-1.5"><Starters starters={CALL_STARTERS} surface="light" oneRow onPick={(text) => !sending && starter.write(text)}/></div>
            </div>
            <div role="alert">
              {failure && (
                <p className="rounded-[0_18px_18px_18px] bg-ink px-4 py-3 text-[17px]/[1.4] font-bold text-paper">
                  {failure}{" "}
                  <a href={CONTACT_PHONE_HREF} className="text-lime underline">Zavolat</a>{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-lime underline">Napsat e-mail</a>
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <StudioButton type="submit" busy={sending}>{sending ? "Odesílám" : failure ? "Zkusit znovu" : "Zavolejte mi"}</StudioButton>
              <p className="text-[15px]/[1.5] text-ink">
                Údaje použiju jen k odpovědi. <DrawnLink href="/zasady-ochrany-osobnich-udaju">Osobní údaje</DrawnLink>
              </p>
            </div>
            <p role="status" className="sr-only">{sending ? "Načítání" : ""}</p>
          </form>
        </div>
      )}
    </Dialog>
  );
};
export default CallWindow;