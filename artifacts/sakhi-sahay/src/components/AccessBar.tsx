import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { LogOut } from "lucide-react";

type Language = "en" | "hi" | "mr";
const LanguageContext = createContext<Language>("en");
export function useText() {
  const language = useContext(LanguageContext);
  return (en: string, hi: string, mr: string) => ({ en, hi, mr })[language];
}

function exit() {
  document.documentElement.style.visibility = "hidden";
  document.title = "";
  window.location.replace("about:blank");
}

function Bar({ change }: { change: (lang: Language) => void }) {
  const t = useText();
  const language = useContext(LanguageContext);
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.isComposing) exit();
    };
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <div className="sticky top-0 z-[3000] bg-rose-950 text-white">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 h-11 flex items-center gap-2 text-xs">
        <select
          aria-label="Language / भाषा"
          className="bg-rose-950 font-semibold h-full"
          value={language}
          onChange={(e) => change(e.target.value as Language)}
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
          <option value="mr">मराठी</option>
        </select>
        <span role="status" className="mr-auto">
          {offline && t("Offline", "ऑफ़लाइन", "ऑफलाइन")}
        </span>
        <span className="text-right text-[10px] sm:text-xs leading-tight">
          {t(
            "History isn’t cleared",
            "इतिहास नहीं मिटेगा",
            "इतिहास पुसला जाणार नाही",
          )}
        </span>
        <button
          type="button"
          onClick={exit}
          aria-keyshortcuts="Escape"
          className="shrink-0 flex items-center gap-1.5 bg-white text-rose-950 rounded-lg px-2.5 py-2 font-bold"
        >
          <LogOut size={15} />
          {t("Quick exit", "तुरंत निकलें", "लगेच बाहेर पडा")}
          <kbd className="hidden sm:inline text-rose-600">Esc</kbd>
        </button>
      </div>
    </div>
  );
}

export default function AccessBar({ children }: { children: ReactNode }) {
  const [language, change] = useState<Language>(() => {
    try {
      const lang = sessionStorage.getItem("language");
      if (lang === "hi" || lang === "mr") return lang;
    } catch {
      /* Storage may be unavailable. */
    }
    return "en";
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try {
      sessionStorage.setItem("language", language);
    } catch {
      /* Use memory only. */
    }
  }, [language]);
  return (
    <LanguageContext.Provider value={language}>
      <Bar change={change} />
      {children}
    </LanguageContext.Provider>
  );
}
