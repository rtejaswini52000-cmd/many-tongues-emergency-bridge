import { Languages, Loader2, Mic, Send, Stethoscope, User, Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { getLanguage, type LanguageCode } from "@/lib/bridge/languages";

export type TranslationStatus = "idle" | "listening" | "translating" | "done" | "error";

const statusText: Record<TranslationStatus, string> = {
  idle: "Waiting for a message",
  listening: "Listening…",
  translating: "Translating…",
  done: "Translated",
  error: "Could not process. Try again.",
};

function PanelShell({ title, icon, tone, lang, children }: { title: string; icon: ReactNode; tone: "patient" | "responder" | "neutral"; lang?: LanguageCode; children: ReactNode }) {
  const head = tone === "patient" ? "bg-patient text-primary-foreground" : tone === "responder" ? "bg-responder text-primary-foreground" : "bg-primary text-primary-foreground";
  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <header className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3 ${head}`}>
        <h2 className="flex min-w-0 items-center gap-2 font-display text-base font-bold uppercase tracking-wide">
          <span className="shrink-0">{icon}</span>
          <span className="truncate">{title}</span>
        </h2>
        {lang && (
          <span className="shrink-0 rounded-md bg-card/20 px-2 py-0.5 text-sm font-semibold">
            {getLanguage(lang).name} · {getLanguage(lang).native}
          </span>
        )}
      </header>
      <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
    </section>
  );
}

function Field({ label, children, empty }: { label: string; children?: ReactNode; empty: string }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="min-h-16 rounded-lg border bg-muted/50 p-3 text-base leading-relaxed">
        {children || <span className="text-muted-foreground">{empty}</span>}
      </div>
    </div>
  );
}

export function PatientPanel(props: {
  lang: LanguageCode;
  autoDetect?: boolean;
  recognized: string;
  reply: string;
  listening: boolean;
  disabled?: boolean;
  onMic: () => void;
  onPlayReply: () => void;
  extra?: ReactNode;
}) {
  return (
    <PanelShell title="Patient / Bystander" icon={<User className="h-5 w-5" />} tone="patient" lang={props.lang}>
      {props.autoDetect && <p className="text-xs font-medium text-patient">Auto detect on</p>}
      <div className="flex flex-col items-center gap-2 py-2">
        <button
          type="button"
          onClick={props.onMic}
          disabled={props.disabled}
          aria-pressed={props.listening}
          className={`flex h-28 w-28 items-center justify-center rounded-full bg-emergency text-emergency-foreground shadow-lg ring-8 ring-emergency/15 hover:bg-emergency/90 focus-visible:outline-hidden focus-visible:ring-emergency/40 disabled:opacity-50 ${props.listening ? "ring-emergency/40" : ""}`}
          aria-label="Tap to Speak"
        >
          {props.listening ? <Loader2 className="h-12 w-12 animate-spin" /> : <Mic className="h-12 w-12" />}
        </button>
        <span className="font-display text-lg font-bold">{props.listening ? "Listening…" : "Tap to Speak"}</span>
      </div>
      {props.extra}
      <Field label="Recognized speech" empty="Your words will appear here.">{props.recognized}</Field>
      <div>
        <Field label="Responder reply (translated)" empty="The responder's reply will appear here.">{props.reply}</Field>
        <button
          type="button"
          onClick={props.onPlayReply}
          disabled={!props.reply}
          className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border-2 border-patient font-semibold text-patient hover:bg-patient-soft disabled:opacity-40"
        >
          <Volume2 className="h-5 w-5" /> Hear response
        </button>
      </div>
    </PanelShell>
  );
}

export function TranslationPanel({ original, translated, status, simulated }: { original: string; translated: string; status: TranslationStatus; simulated: boolean }) {
  const dot = status === "done" ? "bg-patient" : status === "error" ? "bg-emergency" : status === "idle" ? "bg-muted-foreground" : "bg-warning";
  return (
    <PanelShell title="AI Translation" icon={<Languages className="h-5 w-5" />} tone="neutral">
      <div className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold" role="status">
        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        {statusText[status]}
        {simulated && status === "done" && <span className="ml-auto text-xs font-medium text-muted-foreground">Simulated</span>}
      </div>
      <Field label="Original message" empty="—">{original}</Field>
      <Field label="Translated message" empty="—">{translated}</Field>
    </PanelShell>
  );
}

export function ResponderPanel(props: {
  lang: LanguageCode;
  incoming: string;
  response: string;
  onResponseChange?: (v: string) => void;
  onRespond?: () => void;
  onPlay: () => void;
  readOnly?: boolean;
  busy?: boolean;
}) {
  return (
    <PanelShell title="Responder" icon={<Stethoscope className="h-5 w-5" />} tone="responder" lang={props.lang}>
      <div>
        <Field label="Translated message" empty="Incoming messages will appear here.">
          {props.incoming && <span className="text-lg font-semibold">{props.incoming}</span>}
        </Field>
        <button
          type="button"
          onClick={props.onPlay}
          disabled={!props.incoming}
          className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border-2 border-responder font-semibold text-responder hover:bg-responder-soft disabled:opacity-40"
        >
          <Volume2 className="h-5 w-5" /> Play Audio
        </button>
      </div>
      <form
        className="mt-auto flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          props.onRespond?.();
        }}
      >
        <label htmlFor="response" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Response
        </label>
        <textarea
          id="response"
          rows={3}
          value={props.response}
          readOnly={props.readOnly}
          onChange={(e) => props.onResponseChange?.(e.target.value)}
          placeholder="Type your reply to the patient…"
          className="rounded-lg border border-input bg-card p-3 text-base focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
        />
        {!props.readOnly && (
          <button
            type="submit"
            disabled={!props.response.trim() || props.busy}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-responder font-semibold text-primary-foreground hover:bg-responder/90 disabled:opacity-40"
          >
            <Send className="h-5 w-5" /> Respond
          </button>
        )}
      </form>
    </PanelShell>
  );
}
