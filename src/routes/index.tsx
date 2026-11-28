import { createFileRoute, Link } from "@tanstack/react-router";
import { PlayCircle, Siren } from "lucide-react";
import { LogoMark } from "@/components/bridge/Logo";
import { FlowStrip } from "@/components/bridge/FlowStrip";
import { Disclaimer } from "@/components/bridge/Disclaimer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Emergency Bridge — Breaking language barriers" },
      { name: "description", content: "Voice-first multilingual communication between patients, bystanders and emergency responders." },
      { property: "og:title", content: "Emergency Bridge" },
      { property: "og:description", content: "Breaking language barriers when every second matters." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-14 text-center sm:py-20">
      <LogoMark className="h-20 w-20" />
      <h1 className="mt-6 font-display text-5xl font-bold tracking-tight sm:text-6xl">Emergency Bridge</h1>
      <p className="mt-3 text-xl font-medium text-emergency sm:text-2xl">Breaking language barriers when every second matters.</p>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        Speak in your own language. Emergency Bridge turns your words into text, translates them for the doctor or
        ambulance crew, and reads their reply back to you in your language.
      </p>
      <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Link
          to="/setup"
          className="inline-flex h-16 items-center justify-center gap-3 rounded-xl bg-emergency px-8 text-lg font-bold text-emergency-foreground shadow-md hover:bg-emergency/90"
        >
          <Siren className="h-6 w-6" /> Start Emergency Session
        </Link>
        <Link
          to="/demo"
          className="inline-flex h-16 items-center justify-center gap-3 rounded-xl border-2 border-primary bg-card px-8 text-lg font-bold text-primary hover:bg-muted"
        >
          <PlayCircle className="h-6 w-6" /> Try Demo Mode
        </Link>
      </div>
      <div className="mt-14 w-full rounded-2xl border bg-card p-5 text-left">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">How it works</p>
        <FlowStrip />
      </div>
      <div className="mt-6 max-w-xl">
        <Disclaimer />
      </div>
    </main>
  );
}
