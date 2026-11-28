import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { LanguageCode } from "./languages";
import type { Message } from "./types";

interface SessionState {
  patientLang: LanguageCode;
  responderLang: LanguageCode;
  autoDetect: boolean;
  messages: Message[];
  setLanguages: (p: LanguageCode, r: LanguageCode, auto: boolean) => void;
  addMessage: (m: Omit<Message, "id" | "timestamp"> & { timestamp?: number }) => void;
  replaceMessages: (m: Message[]) => void;
  clear: () => void;
}

const Ctx = createContext<SessionState | null>(null);

let counter = 0;
export function newId() {
  counter += 1;
  return `m${Date.now()}-${counter}`;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [patientLang, setP] = useState<LanguageCode>("te");
  const [responderLang, setR] = useState<LanguageCode>("en");
  const [autoDetect, setAuto] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const value = useMemo<SessionState>(
    () => ({
      patientLang,
      responderLang,
      autoDetect,
      messages,
      setLanguages: (p, r, a) => {
        setP(p);
        setR(r);
        setAuto(a);
      },
      addMessage: (m) =>
        setMessages((prev) => [...prev, { ...m, id: newId(), timestamp: m.timestamp ?? Date.now() }]),
      replaceMessages: setMessages,
      clear: () => setMessages([]),
    }),
    [patientLang, responderLang, autoDetect, messages],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession must be used inside SessionProvider");
  return v;
}
