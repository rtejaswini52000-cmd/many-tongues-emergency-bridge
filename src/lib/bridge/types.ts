import type { LanguageCode } from "./languages";

export type Speaker = "patient" | "responder";

export interface Message {
  id: string;
  speaker: Speaker;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  original: string;
  translation: string;
  timestamp: number;
  simulated: boolean;
}
