import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import HttpBackend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";
import dayjs from "dayjs";
import { baseUrl } from "./env";

export const languages = [
  { id: "en-GB", label: "English" },
  { id: "pt-BR", label: "Português (Brasil)" },
  { id: "es-ES", label: "Español" },
  { id: "fr-FR", label: "Français" },
  { id: "de-DE", label: "Deutsch" },
  { id: "it-IT", label: "Italiano" },
  { id: "ca-ES", label: "Català" },
  { id: "pl-PL", label: "Polski" },
  { id: "zh-CN", label: "简体中文" },
] as const;

const supported = languages.map((l) => l.id) as string[];

export const i18nReady = i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: "en-GB",
    supportedLngs: supported,
    nonExplicitSupportedLngs: false,
    load: "currentOnly",
    backend: { loadPath: `${baseUrl}/locales/{{lng}}/translation.json` },
    detection: {
      order: ["localStorage", "cookie", "navigator"],
      caches: ["localStorage", "cookie"],
      convertDetectedLanguage: (lng: string) => {
        if (supported.includes(lng)) return lng;
        const base = lng.split("-")[0];
        if (base === "pt") return "pt-BR";
        if (base === "en") return "en-GB";
        return supported.find((s) => s.startsWith(base + "-")) ?? "en-GB";
      },
    },
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  dayjs.locale(lng.toLowerCase().split("-")[0]);
});

export default i18n;
