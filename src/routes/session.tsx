import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { History, Keyboard } from "lucide-react";
import { StatusIndicator, PatientPanel, ResponderPanel, TranslationPanel, type TranslationStatus } from "@/components/bridge/Panels";
import { FlowStrip } from "@/components/bridge/FlowStrip";
import { Disclaimer } from "@/components/bridge/Disclaimer";
import { useSession } from "@/lib/bridge/session";
import { speechToText, textToSpeech, translator } from "@/lib/bridge/services";

export const Route = createFileRoute("/session")({
  head: () => ({
    meta: [
      { title: "Emergency session — Emergency Bridge" },
      { name: "description", content: "Speak, translate and reply between patient and responder." },
      { property: "og:title", content: "Emergency session — Emergency Bridge" },
      { property: "og:description", content: "Live multilingual communication between patient and responder." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SessionPage,
});

const flowStep: Record<TranslationStatus, number> = { ready: 0, listening: 1, processing: 2, translated: 3, response: 6, error: 0 };

function SessionPage() {
  const s = useSession();
  const [status, setStatus] = useState<TranslationStatus>("ready");
  const [recognized, setRecognized] = useState("");
  const [original, setOriginal] = useState("");
  const [translated, setTranslated] = useState("");
  const [incoming, setIncoming] = useState("");
  const [reply, setReply] = useState("");
  const [response, setResponse] = useState("");
  const [typed, setTyped] = useState("");
  const [sttAvailable, setSttAvailable] = useState(false);
  const [simulated, setSimulated] = useState(true);

  useEffect(() => setSttAvailable(speechToText.isAvailable()), []);

  async function sendPatient(text: string) {
    if (!text.trim()) return;
    setRecognized(text);
    setOriginal(text);
    setStatus("processing");
    const t = await translator.translate(text, s.patientLang, s.responderLang);
    setTranslated(t.text);
    setIncoming(t.text);
    setSimulated(t.simulated);
    setStatus("translated");
    s.addMessage({ speaker: "patient", sourceLang: s.patientLang, targetLang: s.responderLang, original: text, translation: t.text, simulated: t.simulated });
  }

  async function onMic() {
    if (!sttAvailable) return;
    setStatus("listening");
    try {
      const text = await speechToText.listen(s.patientLang);
      if (!text) return setStatus("ready");
      await sendPatient(text);
    } catch {
      setStatus("error");
    }
  }

  async function onRespond() {
    const text = response.trim();
    if (!text) return;
    setOriginal(text);
    setStatus("processing");
    const t = await translator.translate(text, s.responderLang, s.patientLang);
    setTranslated(t.text);
    setReply(t.text);
    setSimulated(t.simulated);
    setStatus("response");
    setResponse("");
    s.addMessage({ speaker: "responder", sourceLang: s.responderLang, targetLang: s.patientLang, original: text, translation: t.text, simulated: t.simulated });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="truncate font-display text-2xl font-bold sm:text-3xl">Emergency session</h1>
          <StatusIndicator status={status} />
        </div>
        <Link to="/history" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border bg-card px-4 font-semibold hover:bg-muted">
          <History className="h-5 w-5" /> History ({s.messages.length})
        </Link>
      </div>
      <div className="mb-5 overflow-x-auto">
        <FlowStrip active={flowStep[status]} />
      </div>
      <p className="mb-5 rounded-lg border border-warning bg-warning/20 px-4 py-2 text-sm">
        Translation service not yet connected: messages are passed through with a placeholder label.{" "}
        <Link to="/demo" className="font-semibold underline">See Demo Mode</Link> for a full example.
      </p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <PatientPanel
          lang={s.patientLang}
          autoDetect={s.autoDetect}
          recognized={recognized}
          reply={reply}
          listening={status === "listening"}
          disabled={!sttAvailable || status === "listening" || status === "processing"}
          onMic={onMic}
          onPlayReply={() => textToSpeech.speak(reply, s.patientLang)}
          extra={
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void sendPatient(typed);
                setTyped("");
              }}
            >
              {!sttAvailable && <p className="text-center text-sm text-muted-foreground">Voice input isn't supported in this browser. Type instead.</p>}
              <div className="flex gap-2">
                <label htmlFor="typed" className="sr-only">Type a message</label>
                <input id="typed" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Or type a message…" className="h-12 min-w-0 flex-1 rounded-lg border border-input bg-card px-3" />
                <button type="submit" disabled={!typed.trim()} className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-lg bg-patient px-4 font-semibold text-primary-foreground disabled:opacity-40">
                  <Keyboard className="h-4 w-4" /> Send
                </button>
              </div>
            </form>
          }
        />
        <TranslationPanel original={original} translated={translated} status={status} simulated={simulated} />
        <ResponderPanel
          lang={s.responderLang}
          incoming={incoming}
          response={response}
          onResponseChange={setResponse}
          onRespond={onRespond}
          onPlay={() => textToSpeech.speak(incoming, s.responderLang)}
          busy={status === "processing"}
        />
      </div>
      <div className="mt-6"><Disclaimer /></div>
    </main>
  );
}
