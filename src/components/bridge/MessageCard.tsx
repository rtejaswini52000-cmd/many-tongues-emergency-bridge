import { Stethoscope, User, Volume2 } from "lucide-react";
import { getLanguage } from "@/lib/bridge/languages";
import { textToSpeech } from "@/lib/bridge/services";
import type { Message } from "@/lib/bridge/types";

export function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function MessageCard({ m }: { m: Message }) {
  const isPatient = m.speaker === "patient";
  const src = getLanguage(m.sourceLang);
  const tgt = getLanguage(m.targetLang);
  return (
    <article
      className={`rounded-xl border-l-4 bg-card p-4 shadow-xs ${isPatient ? "border-l-patient sm:mr-12" : "border-l-responder sm:ml-12"}`}
    >
      <header className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${isPatient ? "bg-patient-soft text-patient" : "bg-responder-soft text-responder"}`}>
            {isPatient ? <User className="h-4 w-4" /> : <Stethoscope className="h-4 w-4" />}
          </span>
          <span className="truncate text-sm font-semibold">{isPatient ? "Patient / Bystander" : "Responder"}</span>
          <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            {src.name} → {tgt.name}
          </span>
        </div>
        <time className="shrink-0 text-xs tabular-nums text-muted-foreground">{formatTime(m.timestamp)}</time>
      </header>
      <dl className="grid gap-2 text-sm">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Original ({src.name})</dt>
          <dd className="mt-0.5">{m.original}</dd>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
          <div className="min-w-0">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Translation ({tgt.name}){m.simulated ? " · simulated" : ""}
            </dt>
            <dd className="mt-0.5 font-medium">{m.translation}</dd>
          </div>
          <button
            type="button"
            onClick={() => textToSpeech.speak(m.translation, m.targetLang)}
            className="shrink-0 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Play translation"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
      </dl>
    </article>
  );
}
