import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./translations/en";
import rw from "./translations/rw";
import fr from "./translations/fr";
import sw from "./translations/sw";

// To add a language: create translations/<code>.js and add one line to LANGUAGES + resources.
// verified:false languages are shown as "(draft)" in the selector until a native speaker approves them.
export const LANGUAGES = [
  { code: "en", name: "English", flag: "🇬🇧", verified: true },
  { code: "rw", name: "Kinyarwanda", flag: "🇷🇼", verified: false },
  { code: "fr", name: "Français", flag: "🇫🇷", verified: false },
  { code: "sw", name: "Kiswahili", flag: "🇰🇪", verified: false },
];
const RTL = ["ar", "he", "fa", "ur"];

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, rw: { translation: rw }, fr: { translation: fr }, sw: { translation: sw } },
  lng: localStorage.getItem("atr_lang") || "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

function applyDir(lng) {
  document.documentElement.lang = lng;
  document.documentElement.dir = RTL.includes(lng) ? "rtl" : "ltr";
}
applyDir(i18n.language);
i18n.on("languageChanged", (lng) => { localStorage.setItem("atr_lang", lng); applyDir(lng); });

export default i18n;
