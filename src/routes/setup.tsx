import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Stethoscope, User } from "lucide-react";
import { LANGUAGES, type LanguageCode } from "@/lib/bridge/languages";
import { useSession } from "@/lib/bridge/session";

export const Route = createFileRoute("/setup")({
  head: () => ({
    meta: [
      { title: "Language setup — Emergency Bridge" },
      { name: "description", content: "Choose the patient and responder languages for an emergency session." },
      { property: "og:title", content: "Language setup — Emergency Bridge" },
      { property: "og:description", content: "Choose the patient and responder languages." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Setup,
});

function LangSelect({ id, label, icon, value, onChange, disabled }: { id: string; label: string; icon: React.ReactNode; value: LanguageCode; onChange: (v: LanguageCode) => void; disabled?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-center gap-2 text-base font-semibold">
        {icon} {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as LanguageCode)}
        className="h-14 w-full rounded-xl border-2 border-input bg-card px-4 text-lg font-medium focus-visible:border-ring focus-visible:outline-hidden disabled:opacity-50"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name} — {l.native}
          </option>
        ))}
      </select>
    </div>
  );
}

function Setup() {
  const s = useSession();
  const navigate = useNavigate();
  const [p, setP] = useState(s.patientLang);
  const [r, setR] = useState(s.responderLang);
  const [auto, setAuto] = useState(s.autoDetect);

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <p className="text-sm font-semibold uppercase tracking-wide text-emergency">Step 1 of 2</p>
      <h1 className="mt-1 font-display text-4xl font-bold">Language setup</h1>
      <p className="mt-2 text-muted-foreground">Choose who speaks which language. You can change this later.</p>
      <form
        className="mt-8 flex flex-col gap-6 rounded-2xl border bg-card p-6 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          s.setLanguages(p, r, auto);
          s.clear();
          void navigate({ to: "/session" });
        }}
      >
        <LangSelect id="patient-lang" label="Patient/Bystander Language" icon={<User className="h-5 w-5 text-patient" />} value={p} onChange={setP} disabled={auto} />
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed p-4">
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="h-6 w-6 accent-patient" />
          <span>
            <span className="block font-semibold">Auto Detect</span>
            <span className="text-sm text-muted-foreground">Detect the patient's language from their speech. Uses the selection above as a fallback.</span>
          </span>
        </label>
        <LangSelect id="responder-lang" label="Responder Language" icon={<Stethoscope className="h-5 w-5 text-responder" />} value={r} onChange={setR} />
        <button type="submit" className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-emergency text-lg font-bold text-emergency-foreground hover:bg-emergency/90">
          Continue <ArrowRight className="h-5 w-5" />
        </button>
      </form>
    </main>
  );
}
