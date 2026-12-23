import arMessages from "../../messages/ar.json";
import enMessages from "../../messages/en.json";
import esMessages from "../../messages/es.json";
import frMessages from "../../messages/fr.json";

export const languages = [
  { code: "ar", name: arMessages.language.name, flag: "dz" },
  { code: "es", name: esMessages.language.name, flag: "es" },
  { code: "fr", name: frMessages.language.name, flag: "fr" },
  { code: "en", name: enMessages.language.name, flag: "us" },
] as const;

export type FlagCode = (typeof languages)[number]["flag"];
