import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCard } from "@/components/bridge/MessageCard";
import { useSession } from "@/lib/bridge/session";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Conversation history — Emergency Bridge" },
      { name: "description", content: "Chronological record of the patient and responder conversation." },
      { property: "og:title", content: "Conversation history — Emergency Bridge" },
      { property: "og:description", content: "Every message with speaker, language, original, translation and time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const s = useSession();
  const sorted = [...s.messages].sort((a, b) => a.timestamp - b.timestamp);
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold">Conversation history</h1>
          <p className="text-muted-foreground">{sorted.length} message{sorted.length === 1 ? "" : "s"}, oldest first</p>
        </div>
        {sorted.length > 0 && (
          <button type="button" onClick={s.clear} className="h-11 shrink-0 rounded-lg border bg-card px-4 font-semibold hover:bg-muted">
            Clear
          </button>
        )}
      </div>
      <div className="mb-4 flex gap-4 text-sm">
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-patient" />Patient / Bystander</span>
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-responder" />Responder</span>
      </div>
      {sorted.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <p className="font-semibold">No messages yet</p>
          <p className="mt-1 text-muted-foreground">Start a session or load a demo scenario.</p>
          <div className="mt-4 flex justify-center gap-2">
            <Link to="/setup" className="rounded-lg bg-emergency px-4 py-2.5 font-semibold text-emergency-foreground">Start session</Link>
            <Link to="/demo" className="rounded-lg border px-4 py-2.5 font-semibold">Demo Mode</Link>
          </div>
        </div>
      ) : (
        <ol className="flex flex-col gap-3">
          {sorted.map((m) => (
            <li key={m.id}><MessageCard m={m} /></li>
          ))}
        </ol>
      )}
    </main>
  );
}
