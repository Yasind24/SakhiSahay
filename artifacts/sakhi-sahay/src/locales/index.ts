import en from "./en.json";
import hi from "./hi.json";
import mr from "./mr.json";
import bn from "./bn.json";
import ta from "./ta.json";
import te from "./te.json";
import gu from "./gu.json";
import kn from "./kn.json";

export const names = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
  bn: "বাংলা",
  ta: "தமிழ்",
  te: "తెలుగు",
  gu: "ગુજરાતી",
  kn: "ಕನ್ನಡ",
};
export type Language = keyof typeof names;
export type Message = keyof typeof en;
export const messages: Record<Language, Record<Message, string>> = {
  en,
  hi,
  mr,
  bn,
  ta,
  te,
  gu,
  kn,
};
export function isLanguage(value: string | null): value is Language {
  return value !== null && Object.prototype.hasOwnProperty.call(names, value);
}
