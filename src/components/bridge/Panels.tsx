import { Languages, Mic, Send, Stethoscope, User, Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { getLanguage, type LanguageCode } from "@/lib/bridge/languages";

export type TranslationStatus = "ready" | "listening" | "processing" | "translated" | "response" | "error";

export const statusText: Record<TranslationStatus, string> = {
  ready: "Ready",
  listening: "Listening…",
  processing: "Processing",
  translated: "Translation complete",
  response: "Response ready",
  error: "Could not process. Try again.",
};

const statusDot: Record<TranslationStatus, string> = {
  ready: "bg-muted-foreground",
  listening: "bg-emergency animate-pulse",
  processing: "bg-warning",
  translated: "bg-patient",
  response: "bg-responder",
  error: "bg-emergency",
};

export function StatusIndicator({ status, simulated }: { status: TranslationStatus; simulated?: boolean }) {
  return (
    <div role="status" aria-label="Session status" className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm font-semibold">
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDot[status]}`} />
      {statusText[status]}
      {simulated && <span className="text-xs font-medium text-muted-foreground">· simulated</span>}
    </div>
  );
}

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

function Field({ label, children, empty, tone }: { label: string; children?: ReactNode; empty: string; tone?: "patient" | "responder" }) {
  const t = tone === "patient" ? "border-l-4 border-l-patient bg-patient-soft/60" : tone === "responder" ? "border-l-4 border-l-responder bg-responder-soft/60" : "bg-muted/50";
  return (
    <div>
      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <div className={`min-h-16 rounded-lg border p-3 text-base leading-relaxed ${t}`}>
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
  simulatedMic?: boolean;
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
          <Mic className="h-12 w-12" />
        </button>
        <span className="font-display text-lg font-bold">{props.listening ? "Listening…" : "Tap to Speak"}</span>
        {props.listening && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emergency/10 px-2.5 py-0.5 text-xs font-semibold text-emergency">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emergency" /> Recording
          </span>
        )}
        {props.simulatedMic && <span className="text-xs font-medium text-muted-foreground">Simulated voice input (Demo Mode)</span>}
      </div>
      {props.extra}
      <Field label="Original message (recognized speech)" tone="patient" empty="Your words will appear here.">{props.recognized}</Field>
      <div>
        <Field label="Translated response" tone="responder" empty="The responder's reply will appear here.">{props.reply}</Field>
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
  return (
    <PanelShell title="AI Translation" icon={<Languages className="h-5 w-5" />} tone="neutral">
      <StatusIndicator status={status} simulated={simulated} />
      <Field label="Original message" empty="—">{original}</Field>
      <Field label={simulated ? "AI translation (simulated)" : "AI translation"} empty="—">{translated}</Field>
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
        <Field label="Translated message" tone="patient" empty="Incoming messages will appear here.">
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
          className="rounded-lg border border-input border-l-4 border-l-responder bg-card p-3 text-base focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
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
