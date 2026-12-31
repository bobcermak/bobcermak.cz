import { formatCzk } from "@/lib/calculator";
import { YEARLY } from "./pricing";

export type Question = { question: string; answer: string };
export const QUESTIONS: Question[] = [
  { question: "Budu si moct obsah upravovat sám?", answer: "Ano, od balíčku BYZNYS. Texty, fotky a další obsah měníte v\u00a0administraci bez programování." },
  { question: "Komu bude výsledek patřit?", answer: "Web i\u00a0data jsou vaše. Práva ke kódu si domluvíme předem a\u00a0máte je napsaná v\u00a0nabídce." },
  { question: "Může cena během práce narůst?", answer: "Jen když rozšíříte zadání. Na ceně se domluvíme dřív, než na tom začnu pracovat." },
  { question: "Jak se platí?", answer: "Kdy a\u00a0kolik zaplatíte, máte napsané v\u00a0nabídce ještě před začátkem práce." },
  { question: "Co se platí po spuštění?", answer: `U webů a\u00a0systémů roční správa od ${formatCzk(YEARLY.web)}\u00a0Kč. Kalkulačka ji ukazuje zvlášť.` },
  { question: "Co když po předání něco nefunguje?", answer: "Chybu proti zadání opravím zdarma. Stačí napsat." },
  { question: "Pracujete i mimo Liberec?", answer: "Ano, online po celém Česku." },
  { question: "Kdy se mi ozvete?", answer: "Do 24 hodin, a\u00a0to osobně." },
];