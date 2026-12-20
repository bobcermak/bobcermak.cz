import type { CalculatorType } from "@/lib/calculator";

export type Service = {
  num: string;
  title: string;
  tag: string;
  desc: string;
  calc: CalculatorType;
};
export const services: Service[] = [
  {
    num: "01",
    title: "Weby s administrací",
    tag: "Next.js, CMS",
    desc: "Prezentační weby, kde si obsah (texty, fotky) měníte sami. Načítají se rychle a obejdou se bez WordPressu.",
    calc: "admin",
  },
  {
    num: "02",
    title: "Rezervační a vlastní systémy",
    tag: "Supabase, iCal",
    desc: "Rezervace, synchronizace obsazenosti s Booking.com a systémy na míru podle toho, jak fungujete.",
    calc: "system",
  },
  {
    num: "03",
    title: "Mobilní appky",
    tag: "Expo, RN",
    desc: "Appky pro iOS i Android z jednoho kódu v React Native a Expu. Chovají se jako nativní.",
    calc: "app",
  },
];