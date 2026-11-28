/**
 * Provider interfaces for speech-to-text, translation and text-to-speech.
 * The prototype ships simulated/browser implementations; swap in real APIs
 * (e.g. a server function calling a translation provider) by implementing
 * these interfaces and changing the exports at the bottom.
 */
import { getLanguage, type LanguageCode } from "./languages";

export interface SpeechToTextProvider {
  isAvailable(): boolean;
  listen(lang: LanguageCode): Promise<string>;
}

export interface TranslationProvider {
  translate(text: string, from: LanguageCode, to: LanguageCode): Promise<{ text: string; simulated: boolean }>;
}

export interface TextToSpeechProvider {
  isAvailable(): boolean;
  speak(text: string, lang: LanguageCode): void;
}

type RecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
};

function getRecognition(): RecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as Record<string, unknown>;
  return (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as RecognitionCtor | undefined;
}

export const browserSpeechToText: SpeechToTextProvider = {
  isAvailable: () => !!getRecognition(),
  listen(lang) {
    const Ctor = getRecognition();
    if (!Ctor) return Promise.reject(new Error("unavailable"));
    return new Promise((resolve, reject) => {
      const r = new Ctor();
      r.lang = getLanguage(lang).bcp47;
      r.interimResults = false;
      r.maxAlternatives = 1;
      let done = false;
      r.onresult = (e) => {
        done = true;
        resolve(e.results[0]?.[0]?.transcript ?? "");
      };
      r.onerror = (e) => {
        done = true;
        reject(new Error(e.error));
      };
      r.onend = () => {
        if (!done) resolve("");
      };
      r.start();
    });
  },
};

/** Placeholder translator: marks text as simulated until a real provider is connected. */
export const simulatedTranslator: TranslationProvider = {
  async translate(text, from, to) {
    await new Promise((r) => setTimeout(r, 700));
    if (from === to) return { text, simulated: true };
    return { text: `[${getLanguage(to).name} translation pending provider] ${text}`, simulated: true };
  },
};

export const browserTextToSpeech: TextToSpeechProvider = {
  isAvailable: () => typeof window !== "undefined" && "speechSynthesis" in window,
  speak(text, lang) {
    if (!this.isAvailable()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = getLanguage(lang).bcp47;
    window.speechSynthesis.speak(u);
  },
};

export const speechToText = browserSpeechToText;
export const translator = simulatedTranslator;
export const textToSpeech = browserTextToSpeech;
