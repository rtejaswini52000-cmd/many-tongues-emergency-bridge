import { ArrowRight, Languages, Mic, Stethoscope, User, Volume2, MessageSquareReply } from "lucide-react";

const steps = [
  { label: "Patient / Bystander", icon: User, tone: "patient" },
  { label: "Voice", icon: Mic, tone: "patient" },
  { label: "AI Translation", icon: Languages, tone: "neutral" },
  { label: "Doctor / Responder", icon: Stethoscope, tone: "responder" },
  { label: "Response", icon: MessageSquareReply, tone: "responder" },
  { label: "Translation", icon: Languages, tone: "neutral" },
  { label: "Voice", icon: Volume2, tone: "patient" },
] as const;

const toneCls = {
  patient: "bg-patient-soft text-patient",
  responder: "bg-responder-soft text-responder",
  neutral: "bg-muted text-foreground",
};

export function FlowStrip({ active }: { active?: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold" aria-label="Communication flow">
      {steps.map((s, i) => (
        <li key={i} className="flex items-center gap-1.5">
          <span
            aria-current={active === i ? "step" : undefined}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 ${toneCls[s.tone]} ${active === i ? "ring-2 ring-ring ring-offset-1" : ""} ${active !== undefined && i > active ? "opacity-50" : ""}`}
          >
            <span className="tabular-nums opacity-70">{i + 1}</span>
            <s.icon className="h-3.5 w-3.5" />
            {s.label}
          </span>
          {i < steps.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />}
        </li>
      ))}
    </ol>
  );
}
