"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FC, type SubmitEvent } from "react";
import { flushSync } from "react-dom";
import DrawnLink from "@/components/buttons/DrawnLink";
import StudioButton from "@/components/buttons/StudioButton";
import Honeypot from "@/components/forms/Honeypot";
import ConfirmSent from "@/components/overlays/ConfirmSent";
import SendError from "@/components/overlays/SendError";
import { adjust, isCall, isWebsite, needOf, optionOf, quoteOf, stepsOf, switchNeed, toSelection, type Adjusted, type Choice, type Notice, type StepId } from "@/lib/calculatorChoice";
import { applyPreset, clearDraft, getDraft, setDraft, useDiscountCode, useDraft } from "@/lib/calculatorStore";
import { submitCalculation } from "@/lib/actions/calculation";
import { openCall } from "@/lib/callRequest";
import { headlineOf, priceChange } from "@/lib/calculationSummary";
import { formatCzk } from "@/lib/formatCzk";
import { useKnownField } from "@/lib/knownContact";
import { scrollToTarget } from "@/lib/lenis";
import { shakeField } from "@/lib/motion/bubble";
import { paintStep, playLayout, rememberLayout, type Layout } from "@/lib/motion/calculator";
import { priceView } from "@/lib/priceView";
import type { Price } from "@/lib/pricing";
import { sendInTime } from "@/lib/sendInTime";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/types/contact";
import { REPLY_WITHIN_HOURS } from "@/types/lead";
import { LANG_ID } from "@/types/pricing";
import ItemsStep from "./ItemsStep";
import NeedStep from "./NeedStep";
import PriceBar from "./PriceBar";
import PriceBox from "./PriceBox";
import ScopeStep from "./ScopeStep";
import SendStep from "./SendStep";
import StepTabs from "./StepTabs";
import TextAction from "./TextAction";

const SLOW_MS = 3000;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const FAILED = `Odeslání se nepovedlo. Zkuste to prosím znovu, nebo zavolejte na ${CONTACT_PHONE}.`;
const NEW_LIST = "Ceník je novější než stránka, kterou máte otevřenou.";
const ACTIONS = [
  "mt-6 flex flex-wrap items-center gap-2.5 max-mid:order-2 max-mid:mt-4",
  "max-mid:[&>button:first-child]:w-full max-mid:[&>button:first-child>span:first-child]:flex-1 max-mid:[&>button:first-child>span:first-child]:px-3",
].join(" ");
const MESSAGE = "mt-5.5 rounded-option text-[17px]/[1.45] text-ink max-mid:order-1 max-mid:mt-4";
type Change = { selection: string; price: Price; old: Price; reason: string };
const emailError = (email: string) => {
  if (!email.trim()) return "Doplňte e-mail, ať mám kam poslat odpověď.";
  return EMAIL.test(email.trim()) ? "" : "Zkontrolujte e-mail, má vypadat jako jan@vasefirma.cz.";
};
const czk = (value: number) => `${formatCzk(value)} Kč`.replaceAll(" ", "\u00a0");
const unbroken = (text: string) => text.replace(/(?<=\d) (?=\d|Kč)/g, "\u00a0");
const totalOf = ({ oneTime, monthly }: Price) => oneTime || monthly;
// Four steps with the price always in sight, the choice lives in the tab and is shared with the panel
const Calculator: FC = () => {
  const draft = useDraft();
  const discount = useDiscountCode();
  const [email, setEmail, keepEmail] = useKnownField("email");
  const [notice, setNotice] = useState<(Notice & { choice: Choice }) | null>(null);
  const [wanted, setWanted] = useState(0);
  const [checked, setChecked] = useState({ email: false, consent: false });
  const [sending, setSending] = useState(false);
  const [slow, setSlow] = useState(false);
  const [change, setChange] = useState<Change | null>(null);
  const [failure, setFailure] = useState("");
  const [failures, setFailures] = useState(0);
  const [errorWindow, setErrorWindow] = useState(false);
  const [confirmed, setConfirmed] = useState<string[] | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const before = useRef<Layout | null>(null);
  const openedAt = useRef(0);
  const busy = useRef(false);
  const painting = useRef(false);
  const { choice, note, consent } = draft;
  const steps = stepsOf(choice);
  const step = steps.includes(draft.step) ? draft.step : "need";
  const place = steps.indexOf(step);
  const selection = JSON.stringify(toSelection(choice));
  const news = change?.selection === selection ? change : null;
  const quote = news ? { kind: "price" as const, price: news.price } : quoteOf(choice, Boolean(discount));
  const view = priceView(choice, quote);
  const shownNotice = notice?.choice === choice ? notice : null;
  const [oldPrice, newPrice] = news ? priceChange(news.old, news.price).map(unbroken) : [];
  const errors = {
    email: checked.email ? emailError(email) : "",
    consent: checked.consent && !consent ? "Zaškrtněte prosím souhlas, bez něj vám nemůžu odpovědět." : "",
  };

  useEffect(() => {
    openedAt.current = Date.now();
    const { search } = window.location;
    if (getDraft().preset !== search) applyPreset(search);
  }, []);
  useLayoutEffect(() => {
    if (before.current && root.current) playLayout(root.current, before.current);
    before.current = null;
  });
  const smoothly = (update: () => void) => {
    before.current = rememberLayout(root.current);
    update();
  };
  const choose = ({ choice: next, notice: told }: Adjusted) =>
    smoothly(() => {
      setNotice(told ? { ...told, choice: next } : null);
      setWanted(0);
      setDraft({ choice: next });
    });
  const focusStep = () => body.current?.querySelector<HTMLElement>("input[type=email], [tabindex='-1']")?.focus({ preventScroll: true });
  const goTo = (target: StepId) => {
    if (target === step || busy.current || painting.current || !root.current || !body.current) return;
    painting.current = true;
    const show = () =>
      flushSync(() => {
        setNotice(null);
        setWanted(0);
        setDraft({ step: target });
      });
    paintStep(root.current, body.current, steps.indexOf(target) > place ? 1 : -1, show, () => {
      painting.current = false;
      if (!root.current || !body.current) return;
      if (window.innerWidth <= 900 || root.current.getBoundingClientRect().top < -60) scrollToTarget(body.current);
      focusStep();
    });
  };
  const focusSend = () => requestAnimationFrame(() => form.current?.querySelector<HTMLButtonElement>("[type=submit]")?.focus({ preventScroll: true }));
  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step !== "send" || busy.current || quote.kind !== "price") return;
    const company = String(new FormData(event.currentTarget).get("company") ?? "");
    if (emailError(email) || !consent) {
      smoothly(() => setChecked({ email: true, consent: true }));
      const wrong = emailError(email) ? emailRef.current : consentRef.current;
      if (wrong) shakeField(wrong === consentRef.current ? wrong.parentElement! : wrong);
      return wrong?.focus();
    }
    const { price } = quote;
    const { oneTime, yearly, monthly, from } = price;
    const fields = {
      email: email.trim(),
      consent,
      selection: toSelection(choice),
      seen: { oneTime, yearly, monthly, from },
      ...(note.trim() && { note: note.trim() }),
      ...(discount && { discount }),
    };
    const content = JSON.stringify(fields);
    const attempt = draft.attempt.content === content ? draft.attempt : { content, id: crypto.randomUUID() };
    setDraft({ attempt });
    keepEmail();
    busy.current = true;
    smoothly(() => {
      setSending(true);
      setFailure("");
    });
    const late = window.setTimeout(() => smoothly(() => setSlow(true)), SLOW_MS);
    const state = await sendInTime(() => submitCalculation({ ...fields, id: attempt.id, company, elapsedMs: Date.now() - openedAt.current }), FAILED);
    window.clearTimeout(late);
    busy.current = false;
    smoothly(() => {
      setSending(false);
      setSlow(false);
      if (state.status === "failed") {
        setFailure(state.kind === "form" ? state.message : (/^[^.]*\./.exec(state.message)?.[0] ?? FAILED));
        if (state.kind === "send") {
          setFailures((count) => count + 1);
          setErrorWindow(true);
        }
        return;
      }
      if (state.status === "price") {
        setChange({ selection, price: state.price, old: price, reason: state.message ?? NEW_LIST });
        if (state.message && discount) setDraft({ refused: discount });
        return focusSend();
      }
      setConfirmed([
        `${optionOf(choice).name}, ${unbroken(headlineOf(price))}. Ozvu se do ${REPLY_WITHIN_HOURS} hodin.`,
        state.confirmationSent ? "Kopie s cenou jde i na váš e-mail." : "Kopie na e-mail neodešla, ozvu se i tak.",
      ]);
      setFailures(0);
      setChange(null);
      setChecked({ email: false, consent: false });
      clearDraft(choice);
    });
  };
  const next = steps[place + 1];
  const nextLabel = { need: "", items: "Pokračovat na funkce", scope: "Pokračovat na rozsah", send: needOf(choice).action ?? "Poslat s touto cenou" }[next ?? "need"];
  const mainButton = () => {
    if (isCall(choice)) return <StudioButton key="call" type="button" variant="lime" opens onClick={openCall}>Domluvit hovor</StudioButton>;
    if (step === "send") {
      const label = news ? (news.price.oneTime && news.price.monthly ? "Poslat s novou cenou" : `Poslat za ${czk(totalOf(news.price))}`) : failures ? "Poslat znovu" : "Poslat kalkulaci";
      return <StudioButton key="send" type="submit" variant="lime" busy={sending}>{sending ? "Odesílám" : label}</StudioButton>;
    }
    return <StudioButton key="next" type="button" variant="lime" onClick={() => goTo(next)}>{nextLabel}</StudioButton>;
  };
  const back = place > 0 && (
    <StudioButton
      type="button"
      variant="line"
      disabled={sending}
      onClick={() => {
        if (!news || step !== "send") return goTo(steps[place - 1]);
        setChange(null);
        goTo(isWebsite(choice) ? "scope" : "need");
      }}
    >
      {news && step === "send" ? "Upravit výběr" : "Zpět"}
    </StudioButton>
  );
  return (
    <div ref={root} className="relative">
      <form ref={form} onSubmit={submit} noValidate data-clarity-mask="true" className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-x-[clamp(24px,3.4vw,56px)] max-mid:grid-cols-[minmax(0,1fr)]">
        <Honeypot/>
        <div className="min-w-0">
          <div ref={body} data-column inert={sending} className={`relative flow-root max-mid:pb-4.5 [transition:opacity_0.2s] ${sending ? "opacity-50" : ""}`}>
            <StepTabs steps={steps} current={step} onStep={goTo}/>
            {shownNotice && (
              <div data-part="box-notice" role="status" data-surface="dark" className="-mt-3.5 mb-7 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 rounded-[0_18px_18px_18px] bg-ink px-5 py-2.5 text-[17px]/[1.4] font-semibold text-paper">
                <p className="py-1 text-[17px]/[1.4] font-semibold text-paper">{shownNotice.text}</p>
                {shownNotice.undo && <TextAction onClick={() => choose({ choice: shownNotice.undo! })}>Zpět</TextAction>}
              </div>
            )}
            <div key={step} data-step={step}>
              {step === "need" && <NeedStep choice={choice} onNeed={(need, option) => choose(switchNeed(choice, need, option))}/>}
              {step === "items" && (
                <ItemsStep
                  choice={choice}
                  onItem={(id, on) => choose(adjust({ ...choice, items: on ? [...choice.items, id] : choice.items.filter((item) => item !== id), langs: id === LANG_ID ? 1 : choice.langs }))}
                  onLangs={(langs) => choose(adjust({ ...choice, langs }))}
                  onMore={smoothly}
                />
              )}
              {step === "scope" && <ScopeStep choice={choice} wanted={wanted} discount={Boolean(discount)} onWanted={(pages) => smoothly(() => setWanted(pages))} onChoice={choose} onEditItems={() => goTo("items")}/>}
              {step === "send" && (
                <SendStep
                  need={choice.need}
                  email={email}
                  note={note}
                  consent={consent}
                  errors={errors}
                  emailRef={emailRef}
                  consentRef={consentRef}
                  onEmail={(value) => smoothly(() => setEmail(value))}
                  onEmailLeave={keepEmail}
                  onNote={(value) => setDraft({ note: value })}
                  onConsent={(value) => smoothly(() => setDraft({ consent: value }))}
                />
              )}
            </div>
          </div>
          <PriceBar view={view}/>
        </div>
        <PriceBox view={view} old={news && totalOf(news.old) !== totalOf(news.price) ? totalOf(news.old) : undefined}>
          <div role="status" className="contents">
            {step === "send" && slow && <p data-part="box-slow" className={MESSAGE}>Trvá to déle než obvykle. Počkejte prosím, nejdéle 20 sekund.</p>}
            {step === "send" && news && !sending && (
              <p data-part="box-change" className={`${MESSAGE} border-2 border-ink bg-fog px-4.5 py-4`}>
                <b>Cena se mezitím změnila.</b> Místo {oldPrice} je to {newPrice}. {news.reason} Zatím jsem nic neodeslal.
              </p>
            )}
            {step === "send" && failure && (
              <p data-part="box-failure" className={`${MESSAGE} border-2 border-error-line px-4.5 py-4`}>
                <b className="text-error-text">{failure}</b> Výběr i e-mail zůstaly. Zavolat můžete na{" "}
                <DrawnLink href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</DrawnLink> nebo napsat na <DrawnLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</DrawnLink>.
              </p>
            )}
          </div>
          <div data-actions className={ACTIONS}>
            {mainButton()}
            {back}
            {step === "items" && steps.includes("scope") && (
              <div className="basis-full"><TextAction onClick={() => goTo("send")}>Rozsah doladíme spolu, poslat rovnou</TextAction></div>
            )}
          </div>
        </PriceBox>
      </form>
      {confirmed && (
        <ConfirmSent
          lines={confirmed}
          onClose={() => {
            setConfirmed(null);
            requestAnimationFrame(focusStep);
          }}
        />
      )}
      {errorWindow && (
        <SendError
          again={failures > 1}
          onClose={() => {
            setErrorWindow(false);
            focusSend();
          }}
          onRetry={() => (failures > 1 ? window.location.reload() : form.current?.requestSubmit())}
        />
      )}
    </div>
  );
};
export default Calculator;