import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, History, Play, RotateCcw, Volume2, Wind, Car, HeartPulse, BedSingle } from "lucide-react";
import { DemoBanner } from "@/components/bridge/DemoBanner";
import { PatientPanel, ResponderPanel, StatusIndicator, TranslationPanel, type TranslationStatus } from "@/components/bridge/Panels";
import { MessageCard } from "@/components/bridge/MessageCard";
import { FlowStrip } from "@/components/bridge/FlowStrip";
import { Disclaimer } from "@/components/bridge/Disclaimer";
import { SCENARIOS, getScenario, type ScenarioId, type ScenarioLine } from "@/lib/bridge/scenarios";
import { useSession, newId } from "@/lib/bridge/session";
import { textToSpeech } from "@/lib/bridge/services";
import type { Message } from "@/lib/bridge/types";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Demo Mode — Emergency Bridge" },
      { name: "description", content: "Simulated Telugu–English emergency conversations." },
      { property: "og:title", content: "Demo Mode — Emergency Bridge" },
      { property: "og:description", content: "See how a Telugu-speaking bystander and an English-speaking responder communicate." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DemoPage,
});

const icons = { breathing: Wind, accident: Car, chest: HeartPulse, unconscious: BedSingle };

const flowStep: Record<TranslationStatus, number> = { ready: 0, listening: 1, processing: 2, translated: 3, response: 6, error: 0 };

function toMessage(id: string, l: ScenarioLine, i: number, base: number): Message {
  const p = l.speaker === "patient";
  return { id: `${id}-${i}`, speaker: l.speaker, sourceLang: p ? "te" : "en", targetLang: p ? "en" : "te", original: l.original, translation: l.translation, timestamp: base + i * 15_000, simulated: true };
}

function DemoPage() {
  const s = useSession();
  const [id, setId] = useState<ScenarioId>("breathing");
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<TranslationStatus>("ready");
  const [pending, setPending] = useState<ScenarioLine | null>(null);
  const [base, setBase] = useState(0);
  const timers = useRef<number[]>([]);

  const cancel = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => cancel, []);

  const sc = getScenario(id);
  const busy = status === "listening" || status === "processing";
  const done = step >= sc.lines.length;
  const nextLine = sc.lines[step];

  function later(ms: number, fn: () => void) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function advanceFrom(k: number) {
    const line = sc.lines[k];
    if (!line) return;
    if (k === 0) setBase(Date.now());
    if (line.speaker === "patient") {
      setPending(null);
      setStatus("listening");
      later(1500, () => {
        setPending(line);
        setStatus("processing");
        later(900, () => {
          setPending(null);
          setStep(k + 1);
          setStatus("translated");
        });
      });
    } else {
      setPending(line);
      setStatus("processing");
      later(900, () => {
        setPending(null);
        setStep(k + 1);
        setStatus("response");
      });
    }
  }

  function playPatientExchange(k: number) {
    const line = sc.lines[k];
    const response = sc.lines[k + 1];
    if (!line || line.speaker !== "patient") return;

    cancel();
    if (k === 0) setBase(Date.now());
    setPending(line);
    setStatus("listening");
    later(1200, () => {
      setStatus("processing");
      later(700, () => {
        setPending(null);
        setStep(k + 1);
        setStatus("translated");
        if (response?.speaker !== "responder") return;
        later(500, () => {
          setPending(response);
          setStatus("processing");
          later(700, () => {
            setPending(null);
            setStep(k + 2);
            setStatus("response");
          });
        });
      });
    });
  }

  function reset(newId?: ScenarioId) {
    cancel();
    if (newId) setId(newId);
    setStep(0);
    setPending(null);
    setStatus("ready");
  }

  const messages = sc.lines.slice(0, step).map((l, i) => toMessage(id, l, i, base));
  const last = messages[messages.length - 1];
  const lastPatient = [...messages].reverse().find((m) => m.speaker === "patient");
  const lastResponder = [...messages].reverse().find((m) => m.speaker === "responder");

  const recognized = pending?.speaker === "patient" ? pending.original : lastPatient?.original ?? "";
  const transOriginal = pending ? pending.original : last?.original ?? "";
  const transText = pending ? "" : last?.translation ?? "";

  return (
    <>
      <DemoBanner />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Demo scenarios</h1>
            <p className="text-muted-foreground">Telugu-speaking patient/bystander · English-speaking responder · pre-written sample translations, not live AI</p>
          </div>
          <StatusIndicator status={status} simulated />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4" role="radiogroup" aria-label="Emergency scenario">
          {SCENARIOS.map((x) => {
            const Icon = icons[x.id];
            const active = x.id === id;
            return (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => reset(x.id)}
                className={`flex flex-col items-start gap-2 rounded-xl border-2 bg-card p-3 text-left hover:border-emergency/60 sm:p-4 ${active ? "border-emergency bg-emergency/5" : ""}`}
              >
                <Icon className={`h-7 w-7 ${active ? "text-emergency" : "text-muted-foreground"}`} />
                <span className="font-semibold">{x.title}</span>
                <span className="hidden text-sm text-muted-foreground sm:block">{x.summary}</span>
              </button>
            );
          })}
        </div>

        <ScenarioPreview lines={sc.lines} />

        <div className="mt-5 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
          <button
            type="button"
            onClick={() => {
              reset();
              playPatientExchange(0);
            }}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-emergency px-6 text-lg font-bold text-emergency-foreground hover:bg-emergency/90"
          >
            <Play className="h-5 w-5" /> Run Demo
          </button>
          <button
            type="button"
            disabled={done || busy}
            onClick={() => advanceFrom(step)}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-lg font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
          >
            {done ? "Conversation complete" : "Next Message"} <ChevronRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            disabled={!last || busy}
            onClick={() => last && textToSpeech.speak(last.translation, last.targetLang)}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-primary bg-card px-6 text-lg font-bold text-primary hover:bg-muted disabled:opacity-40"
          >
            <Volume2 className="h-5 w-5" /> Play Audio
          </button>
          <button type="button" onClick={() => reset()} className="inline-flex h-14 items-center justify-center gap-2 rounded-xl border-2 bg-card px-5 font-semibold hover:bg-muted">
            <RotateCcw className="h-5 w-5" /> Restart
          </button>
        </div>

        <div className="my-5 overflow-x-auto"><FlowStrip active={flowStep[status]} /></div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <PatientPanel
            lang="te"
            recognized={recognized}
            reply={lastResponder?.translation ?? ""}
            listening={status === "listening"}
            disabled={busy || done || nextLine?.speaker !== "patient"}
            simulatedMic
            onMic={() => playPatientExchange(step)}
            onPlayReply={() => lastResponder && textToSpeech.speak(lastResponder.translation, "te")}
          />
          <TranslationPanel original={transOriginal} translated={transText} status={status} simulated />
          <div className="md:col-span-2 lg:col-span-1 grid">
            <ResponderPanel
              lang="en"
              incoming={lastPatient?.translation ?? ""}
              response={pending?.speaker === "responder" ? pending.original : lastResponder?.original ?? ""}
              readOnly
              onPlay={() => lastPatient && textToSpeech.speak(lastPatient.translation, "en")}
            />
          </div>
        </div>
        {!done && nextLine && !busy && (
          <p className="mt-3 text-sm text-muted-foreground">
            Next: {nextLine.speaker === "patient" ? "patient speaks — tap the microphone or press Next Message" : "responder replies — press Next Message"}
          </p>
        )}

        <section className="mt-8">
          <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <h2 className="font-display text-xl font-bold">Conversation ({step}/{sc.lines.length})</h2>
            <Link
              to="/history"
              onClick={() => s.replaceMessages(messages.map((m) => ({ ...m, id: newId() })))}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border bg-card px-4 font-semibold hover:bg-muted"
            >
              <History className="h-5 w-5" /> Open in History
            </Link>
          </div>
          {messages.length === 0 ? (
            <p className="rounded-xl border border-dashed bg-card p-6 text-center text-muted-foreground">Press Run Demo to start the sample conversation.</p>
          ) : (
            <ol className="flex flex-col gap-3">
              {messages.map((m) => (
                <li key={m.id}><MessageCard m={m} /></li>
              ))}
            </ol>
          )}
        </section>
        <div className="mt-6"><Disclaimer /></div>
      </main>
    </>
  );
}

function ScenarioPreview({ lines }: { lines: ScenarioLine[] }) {
  const p = lines.find((l) => l.speaker === "patient");
  const r = lines.find((l) => l.speaker === "responder");
  const items = [
    { label: "Original patient message (Telugu)", text: p?.original, lang: "te" },
    { label: "English translated message", text: p?.translation, lang: "en" },
    { label: "Responder question (English)", text: r?.original, lang: "en" },
    { label: "Telugu translated response", text: r?.translation, lang: "te" },
  ];
  return (
    <section aria-label="Scenario details" className="mt-5 rounded-xl border-2 bg-card p-4">
      <dl className="mb-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div><dt className="inline font-semibold">Patient language: </dt><dd className="inline">Telugu</dd></div>
        <div><dt className="inline font-semibold">Responder language: </dt><dd className="inline">English</dd></div>
      </dl>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((it) => (
          <div key={it.label} className="min-w-0 rounded-lg bg-muted p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{it.label}</p>
            <p lang={it.lang} className="mt-1 text-base">{it.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
