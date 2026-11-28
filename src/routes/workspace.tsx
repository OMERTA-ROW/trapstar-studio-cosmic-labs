import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AlertTriangle, Send, Music4, FolderOpen, Gauge } from "lucide-react";
import emblem from "../assets/trapstar-emblem-sm.png";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "Studio Workspace — Midas AI | Trapstar Studios" },
      { name: "description", content: "The Trapstar Studios workspace with the Midas AI studio assistant." },
      { property: "og:title", content: "Midas AI Workspace — Trapstar Studios" },
      { property: "og:description", content: "Studio workspace with the Midas AI assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Workspace,
});

type Msg = { role: "user" | "system"; text: string };

const suggestions = ["Suggest a vocal chain for a dark trap record", "What BPM fits a melodic drill beat?", "Help me plan a mixing session"];

function Workspace() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");

  function send(text: string) {
    const t = text.trim();
    if (!t) return;
    setMessages((m) => [
      ...m,
      { role: "user", text: t },
      { role: "system", text: "Midas AI is not connected yet, so this message was not sent to any AI. Once the AI service is set up, real answers will appear here." },
    ]);
    setInput("");
  }
  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-7xl gap-6 px-5 pt-24 pb-12 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="space-y-4">
        <h1 className="font-display text-xl tracking-widest">WORKSPACE</h1>
        {[
          { icon: FolderOpen, label: "Projects", note: "Coming soon" },
          { icon: Music4, label: "Sessions", note: "Coming soon" },
          { icon: Gauge, label: "Midas AI", note: "Not configured" },
        ].map(({ icon: Icon, label, note }) => (
          <div key={label} className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
            <span className="flex items-center gap-3 text-sm"><Icon className="h-4 w-4 text-primary-glow" />{label}</span>
            <span className="text-xs text-muted-foreground">{note}</span>
          </div>
        ))}
      </aside>

      <section className="flex min-h-[70vh] flex-col overflow-hidden rounded-xl border border-border bg-card">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src={emblem} alt="" className="h-9 w-9 shrink-0 rounded-full shadow-glow" />
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm tracking-[0.2em] text-chrome">MIDAS AI</h2>
              <p className="truncate text-xs text-muted-foreground">Studio assistant</p>
            </div>
          </div>
          <span data-testid="ai-status" className="flex shrink-0 items-center gap-2 rounded-full border border-warning/40 bg-warning/10 px-3 py-1 text-xs text-warning">
            <span className="h-2 w-2 rounded-full bg-warning" /> Not configured
          </span>
        </div>

        <div className="flex gap-3 border-b border-warning/20 bg-warning/5 px-5 py-3 text-sm text-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Preview only: Midas AI isn't connected to an AI service yet. Nothing you type here gets a real AI answer.</p>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-muted-foreground">Ask Midas about your sound, sessions or mix. Example prompts:</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">{m.text}</div>
            ) : (
              <div key={i} className="max-w-[85%] rounded-lg border border-dashed border-warning/40 px-4 py-2.5 text-sm text-warning">
                <span className="mb-1 block text-[10px] font-semibold tracking-widest">SYSTEM NOTICE · NOT AN AI REPLY</span>
                {m.text}
              </div>
            ),
          )}
        </div>

        <form onSubmit={onSubmit} className="flex gap-2 border-t border-border p-4">
          <label htmlFor="midas-input" className="sr-only">Message Midas AI</label>
          <input
            id="midas-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message Midas AI (preview)…"
            className="min-w-0 flex-1 rounded-md border border-input bg-background px-4 py-2.5 text-sm outline-hidden focus:border-primary"
          />
          <button type="submit" aria-label="Send" className="shrink-0 rounded-md bg-primary px-4 text-primary-foreground hover:bg-primary-glow">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </section>
    </main>
  );
}
