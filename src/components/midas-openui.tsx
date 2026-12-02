import { createLibrary, defineComponent, Renderer } from "@openuidev/react-lang";
import { z } from "zod/v4";

// Read-only allowlist: no actions, forms, queries, functions or raw HTML.
const Text = defineComponent({
  name: "Text",
  description: "A paragraph of plain text",
  props: z.object({ text: z.string() }),
  component: ({ props }) => (
    <p className="whitespace-pre-wrap break-words text-sm text-foreground">{props.text}</p>
  ),
});
const BulletList = defineComponent({
  name: "BulletList",
  description: "A short list of plain-text items",
  props: z.object({ items: z.array(z.string()) }),
  component: ({ props }) => (
    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
      {props.items.map((item, i) => (
        <li key={i} className="break-words">
          {item}
        </li>
      ))}
    </ul>
  ),
});
const Metric = defineComponent({
  name: "Metric",
  description: "A labelled read-only value",
  props: z.object({ label: z.string(), value: z.string() }),
  component: ({ props }) => (
    <div className="border-l border-primary/50 pl-3">
      <p className="eyebrow text-muted-foreground">{props.label}</p>
      <p className="font-display text-lg text-primary-glow">{props.value}</p>
    </div>
  ),
});
const Section = defineComponent({
  name: "Section",
  description: "Titled container for Text, BulletList and Metric children",
  props: z.object({
    title: z.string(),
    children: z.array(z.union([Text.ref, BulletList.ref, Metric.ref])),
  }),
  component: ({ props, renderNode }) => (
    <section className="space-y-3 border-y border-border py-4">
      <h3 className="font-display text-base">{props.title}</h3>
      {renderNode(props.children)}
    </section>
  ),
});

export const midasLibrary = createLibrary({
  components: [Section, Text, BulletList, Metric],
  root: "Section",
});

/** System prompt for a future configured provider; unused while AI is unconfigured. */
export const midasOpenUIPrompt = () =>
  midasLibrary.prompt({
    preamble:
      "You are Midas, a creative and simulation R&D planning assistant. Answer in plain text, or in OpenUI Lang using only the listed read-only components.",
    additionalRules: ["Never emit actions, forms, queries or HTML."],
    examples: [`root = Section("Plan", [t])\nt = Text("Block the hero shot.")`],
  });

const OPENUI = /^\s*root\s*=/;
export function isOpenUIResponse(text: string) {
  return OPENUI.test(text);
}

export function MidasMessage({ text, isStreaming = false }: { text: string; isStreaming?: boolean }) {
  if (!isOpenUIResponse(text)) {
    return <p className="whitespace-pre-wrap break-words text-sm">{text}</p>;
  }
  return <Renderer response={text} library={midasLibrary} isStreaming={isStreaming} />;
}
