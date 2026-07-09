"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Clipboard,
  Code2,
  GripVertical,
  Image,
  Laptop,
  LayoutTemplate,
  Lightbulb,
  Megaphone,
  Plus,
  Save,
  Sparkles,
  Target,
  Trash2,
  Wand2
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useToast } from "@/components/Toast";
import { storage } from "@/lib/storage";
import { cn, makeTitle, uid } from "@/lib/utils";
import type { PromptCategoryId, PromptRecord } from "@/types/prompt";

type BlockKind = "role" | "goal" | "context" | "constraints" | "output";

type PromptBlock = {
  id: string;
  kind: BlockKind;
  title: string;
  helper: string;
  content: string;
  collapsed: boolean;
};

type CanvasCategory = {
  id: PromptCategoryId;
  label: string;
  icon: LucideIcon;
  description: string;
};

const categories: CanvasCategory[] = [
  { id: "design", label: "Website & App", icon: Laptop, description: "Screens, flows, SaaS tools" },
  { id: "coding", label: "Coding", icon: Code2, description: "Builds, fixes, architecture" },
  { id: "image", label: "Image", icon: Image, description: "Visual direction" },
  { id: "marketing", label: "Marketing", icon: Megaphone, description: "Ads, funnels, campaigns" },
  { id: "business", label: "Business", icon: Lightbulb, description: "Strategy and planning" }
];

const blockPresets: Record<BlockKind, Omit<PromptBlock, "id" | "collapsed">> = {
  role: {
    kind: "role",
    title: "Role",
    helper: "Define who the AI should become.",
    content: "Act as a Senior UX/UI Architect and product designer."
  },
  goal: {
    kind: "goal",
    title: "Goal",
    helper: "State the exact outcome you want.",
    content: "Redesign PrompterAI into a premium Prompt Builder Canvas experience."
  },
  context: {
    kind: "context",
    title: "Context",
    helper: "Add project, users, and product details.",
    content: "PrompterAI is an AI prompt generation web app for beginners, creators, developers, marketers, students, and business owners."
  },
  constraints: {
    kind: "constraints",
    title: "Constraints",
    helper: "Add rules, tone, platform, and limitations.",
    content: "Use a minimal Apple-like interface. Keep it clean, responsive, accessible, practical, and production-ready."
  },
  output: {
    kind: "output",
    title: "Output",
    helper: "Tell the AI how the answer should be formatted.",
    content: "Return a clear implementation-ready UX plan with layout, components, interaction states, scoring logic, and developer notes."
  }
};

const defaultBlocks: PromptBlock[] = (["role", "goal", "context", "constraints", "output"] as BlockKind[]).map((kind) => ({
  id: uid(kind),
  collapsed: false,
  ...blockPresets[kind]
}));

const suggestionCopy: Record<BlockKind, string[]> = {
  role: ["Make the role more senior and field-specific.", "Mention the exact product discipline, such as SaaS UX or mobile UX."],
  goal: ["Add the primary business outcome.", "Name the specific screen or workflow to improve."],
  context: ["Add target users and their skill level.", "Mention the current limitation of the existing interface."],
  constraints: ["Add accessibility, responsive, and no-clutter requirements.", "Specify the desired visual style and interaction limits."],
  output: ["Ask for component-level details.", "Request mobile, desktop, empty, loading, and error states."]
};

export default function PromptGeneratorWorkspace() {
  const [selectedCategory, setSelectedCategory] = useState<CanvasCategory>(categories[0]);
  const [blocks, setBlocks] = useState<PromptBlock[]>(defaultBlocks);
  const [draggedId, setDraggedId] = useState<string | undefined>();
  const [savedState, setSavedState] = useState<"idle" | "saved">("idle");
  const { showToast } = useToast();

  const prompt = useMemo(
    () =>
      blocks
        .filter((block) => block.content.trim())
        .map((block) => `**${block.title}**\n${block.content.trim()}`)
        .join("\n\n"),
    [blocks]
  );

  const score = useMemo(() => calculateScore(blocks), [blocks]);
  const insights = useMemo(() => getInsights(blocks), [blocks]);

  function updateBlock(id: string, content: string) {
    setBlocks((current) => current.map((block) => (block.id === id ? { ...block, content } : block)));
    setSavedState("idle");
  }

  function toggleBlock(id: string) {
    setBlocks((current) => current.map((block) => (block.id === id ? { ...block, collapsed: !block.collapsed } : block)));
  }

  function addBlock(kind: BlockKind) {
    const preset = blockPresets[kind];
    setBlocks((current) => [...current, { ...preset, id: uid(kind), collapsed: false }]);
    setSavedState("idle");
  }

  function removeBlock(id: string) {
    setBlocks((current) => (current.length > 1 ? current.filter((block) => block.id !== id) : current));
    setSavedState("idle");
  }

  function moveBlock(id: string, direction: -1 | 1) {
    setBlocks((current) => {
      const index = current.findIndex((block) => block.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
    setSavedState("idle");
  }

  function dropBlock(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    setBlocks((current) => {
      const draggedIndex = current.findIndex((block) => block.id === draggedId);
      const targetIndex = current.findIndex((block) => block.id === targetId);
      if (draggedIndex < 0 || targetIndex < 0) return current;
      const next = [...current];
      const [dragged] = next.splice(draggedIndex, 1);
      next.splice(targetIndex, 0, dragged);
      return next;
    });
    setDraggedId(undefined);
    setSavedState("idle");
  }

  async function copyPrompt() {
    await navigator.clipboard.writeText(prompt);
    showToast("Canvas prompt copied");
  }

  function savePrompt() {
    const record: PromptRecord = {
      id: uid("canvas"),
      title: makeTitle(blocks.find((block) => block.kind === "goal")?.content || "Prompt Builder Canvas"),
      category: selectedCategory.id,
      categoryName: selectedCategory.label,
      generatedPrompt: prompt,
      instruction: prompt,
      provider: "gemini",
      model: "Canvas Builder",
      createdAt: new Date().toISOString()
    };

    storage.savePrompt(record);
    setSavedState("saved");
    showToast("Prompt saved to My Library");
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f5f5f7] px-4 py-6 text-[#1d1d1f] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-black/5 bg-white/80 px-3 py-1 text-xs font-semibold text-[#6e6e73] shadow-sm backdrop-blur">
              <Sparkles size={14} className="text-[#0071e3]" />
              Prompt Builder Canvas
            </div>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-[#1d1d1f] sm:text-5xl">Build prompts visually, block by block.</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-[#6e6e73]">
              A minimal Apple-like workspace for structuring role, goal, context, constraints, and output before copying the final prompt.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copyPrompt} className="inline-flex h-11 items-center gap-2 rounded-full border border-black/10 bg-white px-4 text-sm font-semibold text-[#1d1d1f] shadow-sm transition hover:bg-[#fbfbfd]">
              <Clipboard size={17} />
              Copy prompt
            </button>
            <button type="button" onClick={savePrompt} className="inline-flex h-11 items-center gap-2 rounded-full bg-neutral-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-950 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200">
              {savedState === "saved" ? <Check size={17} /> : <Save size={17} />}
              {savedState === "saved" ? "Saved" : "Save"}
            </button>
          </div>
        </header>

        <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)_330px]">
          <aside className="space-y-5">
            <section className="rounded-[28px] border border-black/5 bg-white/80 p-4 shadow-sm backdrop-blur">
              <h2 className="px-2 text-sm font-semibold text-[#1d1d1f]">Categories</h2>
              <div className="mt-3 grid gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl px-3 py-3 text-left transition",
                      selectedCategory.id === category.id ? "bg-[#f5f5f7] text-[#1d1d1f]" : "text-[#6e6e73] hover:bg-[#f5f5f7]"
                    )}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                      <category.icon size={17} className="text-[#0071e3]" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{category.label}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-[#86868b]">{category.description}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-[28px] border border-black/5 bg-white/80 p-4 shadow-sm backdrop-blur">
              <h2 className="px-2 text-sm font-semibold text-[#1d1d1f]">Block Library</h2>
              <div className="mt-3 grid gap-2">
                {(Object.keys(blockPresets) as BlockKind[]).map((kind) => (
                  <button key={kind} type="button" onClick={() => addBlock(kind)} className="flex items-center justify-between rounded-2xl px-3 py-3 text-left text-sm font-semibold text-[#1d1d1f] transition hover:bg-[#f5f5f7]">
                    <span>
                      {blockPresets[kind].title}
                      <span className="mt-0.5 block text-xs font-normal text-[#86868b]">{blockPresets[kind].helper}</span>
                    </span>
                    <Plus size={16} className="text-[#0071e3]" />
                  </button>
                ))}
              </div>
            </section>
          </aside>

          <main className="rounded-[32px] border border-black/5 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[#1d1d1f]">Live Canvas</h2>
                <p className="mt-1 text-sm text-[#6e6e73]">Drag blocks to reorder. Collapse sections to focus.</p>
              </div>
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#f5f5f7] px-3 py-1.5 text-xs font-semibold text-[#6e6e73]">
                <Target size={14} className="text-[#0071e3]" />
                {selectedCategory.label}
              </div>
            </div>

            <div className="grid gap-3">
              {blocks.map((block, index) => (
                <article
                  key={block.id}
                  draggable
                  onDragStart={() => setDraggedId(block.id)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => dropBlock(block.id)}
                  className={cn(
                    "rounded-[24px] border bg-[#fbfbfd] p-3 transition",
                    draggedId === block.id ? "border-[#0071e3] opacity-70" : "border-black/5"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <button type="button" className="cursor-grab rounded-full p-2 text-[#86868b]" aria-label="Drag block">
                      <GripVertical size={17} />
                    </button>
                    <button type="button" onClick={() => toggleBlock(block.id)} className="rounded-full p-2 text-[#6e6e73] hover:bg-white" aria-label={block.collapsed ? "Expand block" : "Collapse block"}>
                      {block.collapsed ? <ChevronRight size={17} /> : <ChevronDown size={17} />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-[#1d1d1f]">{block.title}</h3>
                      <p className="truncate text-xs text-[#86868b]">{block.helper}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveBlock(block.id, -1)} disabled={index === 0} className="rounded-full p-2 text-[#6e6e73] hover:bg-white disabled:opacity-30" aria-label="Move block up">
                        <ArrowUp size={16} />
                      </button>
                      <button type="button" onClick={() => moveBlock(block.id, 1)} disabled={index === blocks.length - 1} className="rounded-full p-2 text-[#6e6e73] hover:bg-white disabled:opacity-30" aria-label="Move block down">
                        <ArrowDown size={16} />
                      </button>
                      <button type="button" onClick={() => removeBlock(block.id)} className="rounded-full p-2 text-[#86868b] hover:bg-white hover:text-red-500" aria-label="Remove block">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {!block.collapsed ? (
                    <div className="mt-3 grid gap-3">
                      <textarea
                        value={block.content}
                        onChange={(event) => updateBlock(block.id, event.target.value)}
                        rows={4}
                        className="min-h-28 resize-y rounded-[18px] border border-black/5 bg-white px-4 py-3 text-sm leading-6 text-[#1d1d1f] outline-none transition placeholder:text-[#86868b] focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10"
                      />
                      <div className="rounded-[18px] bg-white px-4 py-3">
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#6e6e73]">
                          <Wand2 size={14} className="text-[#0071e3]" />
                          Smart suggestions
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {suggestionCopy[block.kind].map((suggestion) => (
                            <button key={suggestion} type="button" onClick={() => updateBlock(block.id, `${block.content.trim()}\n${suggestion}`.trim())} className="rounded-full bg-[#f5f5f7] px-3 py-1.5 text-xs font-medium text-[#6e6e73] transition hover:text-[#0071e3]">
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </main>

          <aside className="space-y-5">
            <section className="rounded-[28px] border border-black/5 bg-white/80 p-5 shadow-sm backdrop-blur">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#1d1d1f]">Prompt Strength</h2>
                  <p className="mt-1 text-xs leading-5 text-[#86868b]">Based on completeness, specificity, and output clarity.</p>
                </div>
                <span className="text-3xl font-semibold tracking-tight text-[#1d1d1f]">{score}</span>
              </div>
              <div className="mt-4 h-2 rounded-full bg-[#f5f5f7]">
                <div className="h-2 rounded-full bg-[#0071e3] transition-all" style={{ width: `${score}%` }} />
              </div>
              <div className="mt-4 grid gap-2">
                {insights.map((insight) => (
                  <div key={insight} className="flex items-start gap-2 rounded-2xl bg-[#f5f5f7] px-3 py-2 text-sm leading-5 text-[#6e6e73]">
                    <Sparkles size={14} className="mt-0.5 shrink-0 text-[#0071e3]" />
                    {insight}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[28px] border border-black/5 bg-white/80 p-5 shadow-sm backdrop-blur">
              <div className="mb-3 flex items-center gap-2">
                <LayoutTemplate size={17} className="text-[#0071e3]" />
                <h2 className="text-sm font-semibold text-[#1d1d1f]">Final Prompt Preview</h2>
              </div>
              <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-[20px] bg-[#f5f5f7] p-4 text-xs leading-6 text-[#1d1d1f]">{prompt}</pre>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

function calculateScore(blocks: PromptBlock[]) {
  const requiredKinds: BlockKind[] = ["role", "goal", "context", "constraints", "output"];
  const completeness = requiredKinds.filter((kind) => blocks.some((block) => block.kind === kind && block.content.trim().length >= 24)).length * 14;
  const detail = blocks.reduce((total, block) => total + Math.min(block.content.trim().length / 90, 1) * 4, 0);
  const orderBonus = requiredKinds.every((kind, index) => blocks[index]?.kind === kind) ? 10 : 4;
  return Math.min(100, Math.round(completeness + detail + orderBonus));
}

function getInsights(blocks: PromptBlock[]) {
  const messages: string[] = [];
  const byKind = new Map(blocks.map((block) => [block.kind, block.content.trim()]));

  if (!byKind.get("context") || byKind.get("context")!.length < 80) messages.push("Context missing or too short.");
  if (!byKind.get("output") || byKind.get("output")!.length < 70) messages.push("Output format unclear.");
  if (!byKind.get("constraints") || byKind.get("constraints")!.length < 70) messages.push("Add constraints for better result.");
  if (!byKind.get("goal") || byKind.get("goal")!.length < 60) messages.push("Goal needs more specificity.");
  if (!messages.length) messages.push("Strong structure. Add examples if you want an even sharper result.");

  return messages.slice(0, 4);
}
