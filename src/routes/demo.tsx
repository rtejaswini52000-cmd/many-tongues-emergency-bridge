import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight, History, RotateCcw, Wind, Car, HeartPulse, BedSingle } from "lucide-react";
import { DemoBanner } from "@/components/bridge/DemoBanner";
import { PatientPanel, ResponderPanel, TranslationPanel } from "@/components/bridge/Panels";
import { MessageCard } from "@/components/bridge/MessageCard";
import { FlowStrip } from "@/components/bridge/FlowStrip";
import { Disclaimer } from "@/components/bridge/Disclaimer";
import { SCENARIOS, getScenario, type ScenarioId } from "@/lib/bridge/scenarios";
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

function DemoPage() {
  const s = useSession();
  const [id, setId] = useState<ScenarioId>("breathing");
  const [step, setStep] = useState(1);
  const [base, setBase] = useState(0);
  useEffect(() => setBase(Date.now() - 60_000), [id]);

  const sc = getScenario(id);
  const shown = sc.lines.slice(0, step);
  const messages: Message[] = shown.map((l, i) => ({
    id: `${id}-${i}`,
    speaker: l.speaker,
    sourceLang: l.speaker === "patient" ? "te" : "en",
    targetLang: l.speaker === "patient" ? "en" : "te",
    original: l.original,
    translation: l.translation,
    timestamp: base + i * 15_000,
    simulated: true,
  }));
  const last = messages[messages.length - 1];
  const lastPatient = [...messages].reverse().find((m) => m.speaker === "patient");
  const lastResponder = [...messages].reverse().find((m) => m.speaker === "responder");
  const done = step >= sc.lines.length;

  return (
    <>
      <DemoBanner />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="font-display text-3xl font-bold">Demo scenarios</h1>
        <p className="text-muted-foreground">Telugu-speaking patient/bystander · English-speaking responder</p>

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
                onClick={() => {
                  setId(x.id);
                  setStep(1);
                }}
                className={`flex flex-col items-start gap-2 rounded-xl border-2 bg-card p-4 text-left hover:border-emergency/60 ${active ? "border-emergency bg-emergency/5" : ""}`}
              >
                <Icon className={`h-7 w-7 ${active ? "text-emergency" : "text-muted-foreground"}`} />
                <span className="font-semibold">{x.title}</span>
                <span className="text-sm text-muted-foreground">{x.summary}</span>
              </button>
            );
          })}
        </div>

        <div className="my-5 overflow-x-auto"><FlowStrip /></div>

        <div className="grid gap-4 lg:grid-cols-3">
          <PatientPanel
            lang="te"
            recognized={lastPatient?.original ?? ""}
            reply={lastResponder?.translation ?? ""}
            listening={false}
            disabled
            onMic={() => {}}
            onPlayReply={() => lastResponder && textToSpeech.speak(lastResponder.translation, "te")}
          />
          <TranslationPanel original={last?.original ?? ""} translated={last?.translation ?? ""} status={last ? "done" : "idle"} simulated />
          <ResponderPanel
            lang="en"
            incoming={lastPatient?.translation ?? ""}
            response={lastResponder?.original ?? ""}
            readOnly
            onPlay={() => lastPatient && textToSpeech.speak(lastPatient.translation, "en")}
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={done}
            onClick={() => setStep((n) => n + 1)}
            className="inline-flex h-14 items-center gap-2 rounded-xl bg-emergency px-6 text-lg font-bold text-emergency-foreground hover:bg-emergency/90 disabled:opacity-40"
          >
            {done ? "Conversation complete" : "Next message"} <ChevronRight className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => setStep(1)} className="inline-flex h-14 items-center gap-2 rounded-xl border-2 bg-card px-5 font-semibold hover:bg-muted">
            <RotateCcw className="h-5 w-5" /> Restart
          </button>
          <Link
            to="/history"
            onClick={() => s.replaceMessages(sc.lines.map((l, i) => ({ id: newId(), speaker: l.speaker, sourceLang: l.speaker === "patient" ? "te" : "en", targetLang: l.speaker === "patient" ? "en" : "te", original: l.original, translation: l.translation, timestamp: base + i * 15_000, simulated: true })))}
            className="inline-flex h-14 items-center gap-2 rounded-xl border-2 bg-card px-5 font-semibold hover:bg-muted"
          >
            <History className="h-5 w-5" /> Open in History
          </Link>
        </div>

        <section className="mt-8">
          <h2 className="mb-3 font-display text-xl font-bold">Conversation ({shown.length}/{sc.lines.length})</h2>
          <ol className="flex flex-col gap-3">
            {messages.map((m) => (
              <li key={m.id}><MessageCard m={m} /></li>
            ))}
          </ol>
        </section>
        <div className="mt-6"><Disclaimer /></div>
      </main>
    </>
  );
}
