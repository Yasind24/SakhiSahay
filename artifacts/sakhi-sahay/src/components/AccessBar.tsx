import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Globe2, LogOut } from "lucide-react";

import {
  isLanguage,
  names,
  messages,
  type Language,
  type Message,
} from "@/locales";
const LanguageContext = createContext<Language>("en");
export function useText() {
  const language = useContext(LanguageContext);
  return (key: Message) => messages[language][key];
}

export function useLanguage() {
  return useContext(LanguageContext);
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
    <div className="sticky top-0 z-[3000] bg-[#40172d] text-white">
      <div className="site-width h-11 flex items-center gap-1 sm:gap-2 text-xs">
        <Globe2 size={15} className="hidden sm:block" />
        <select
          aria-label="Language / भाषा"
          className="bg-[#40172d] font-semibold h-full cursor-pointer sm:text-sm"
          value={language}
          onChange={(e) => change(e.target.value as Language)}
        >
          {Object.entries(names).map(([code, label]) => (
            <option key={code} value={code} lang={code}>
              {label}
            </option>
          ))}
        </select>
        <span
          role="status"
          className="mr-auto max-sm:absolute max-sm:top-full max-sm:left-0 max-sm:bg-rose-950 max-sm:rounded-br max-sm:px-1"
        >
          {offline && t("offline")}
        </span>
        <span className="ml-auto text-right text-[10px] sm:text-xs leading-tight">
          {t("history")}
        </span>
        <button
          type="button"
          onClick={exit}
          aria-keyshortcuts="Escape"
          className="shrink-0 flex items-center gap-1 sm:gap-1.5 bg-white text-rose-950 rounded-lg px-1.5 sm:px-2.5 py-2 font-bold"
        >
          <LogOut size={15} />
          {t("exit")}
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
      if (isLanguage(lang)) return lang;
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
