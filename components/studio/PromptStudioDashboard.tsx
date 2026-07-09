"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Check,
  Code2,
  FileText,
  Image,
  Laptop,
  Megaphone,
  ExternalLink,
  PlaySquare,
  Save,
  Search,
  Sparkles,
  StickyNote
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useToast } from "@/components/Toast";
import { storage } from "@/lib/storage";
import { makeTitle, uid } from "@/lib/utils";
import type { PromptCategoryId, PromptRecord } from "@/types/prompt";

type TargetAI = "ChatGPT" | "Gemini" | "Claude" | "Groq";
type StudioDraft = {
  instruction: string;
  category: StudioCategory;
  targetAI: TargetAI;
  style: string;
  depth: string;
  tone: string;
  format: string;
  generatedPrompt?: string;
};

type StudioCategory = "Website & App" | "Coding" | "Image Generation" | "Resume & Career" | "Marketing" | "Video Script" | "Study" | "Business";

const DRAFT_KEY = "prompterai_studio_draft";

const categories: Array<{ name: StudioCategory; icon: LucideIcon; description: string }> = [
  { name: "Website & App", icon: Laptop, description: "Products, SaaS screens, and flows" },
  { name: "Coding", icon: Code2, description: "APIs, components, tests, refactors" },
  { name: "Image Generation", icon: Image, description: "Visual concepts and art direction" },
  { name: "Resume & Career", icon: FileText, description: "Applications, profiles, interviews" },
  { name: "Marketing", icon: Megaphone, description: "Campaigns, ads, hooks, launches" },
  { name: "Video Script", icon: PlaySquare, description: "Shorts, explainers, outlines" },
  { name: "Study", icon: StickyNote, description: "Notes, lessons, study plans" },
  { name: "Business", icon: BriefcaseBusiness, description: "Strategy, operations, planning" }
];

const defaultDraft: StudioDraft = {
  instruction: "",
  category: "Website & App",
  targetAI: "ChatGPT",
  style: "Professional",
  depth: "Detailed",
  tone: "Clear and practical",
  format: "Prompt"
};

const categoryToId: Record<StudioCategory, PromptCategoryId> = {
  "Website & App": "design",
  Coding: "coding",
  "Image Generation": "image",
  "Resume & Career": "resume",
  Marketing: "marketing",
  "Video Script": "video",
  Study: "study",
  Business: "business"
};

export default function PromptStudioDashboard() {
  const [draft, setDraft] = useState<StudioDraft>(defaultDraft);
  const [history, setHistory] = useState<PromptRecord[]>([]);
  const [saved, setSaved] = useState<PromptRecord[]>([]);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [mobileStep, setMobileStep] = useState(0);
  const { showToast } = useToast();

  useEffect(() => {
    setHistory(storage.getHistory());
    setSaved(storage.getSaved());
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) setDraft({ ...defaultDraft, ...(JSON.parse(raw) as Partial<StudioDraft>) });
    } catch {
      setDraft(defaultDraft);
    }
  }, []);

  useEffect(() => {
    setSaveStatus("saving");
    const timeout = window.setTimeout(() => {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setSaveStatus("saved");
    }, 450);

    return () => window.clearTimeout(timeout);
  }, [draft]);

  function updateDraft<K extends keyof StudioDraft>(key: K, value: StudioDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function generatePrompt() {
    const generatedPrompt = buildPrompt(draft);
    const record: PromptRecord = {
      id: uid("studio"),
      title: makeTitle(draft.instruction || `${draft.category} prompt`),
      category: categoryToId[draft.category],
      categoryName: draft.category,
      generatedPrompt,
      instruction: draft.instruction,
      provider: draft.targetAI === "Groq" ? "groq" : "gemini",
      model: draft.targetAI,
      createdAt: new Date().toISOString()
    };

    storage.addHistory(record);
    setHistory(storage.getHistory());
    setDraft((current) => ({ ...current, generatedPrompt }));
    setMobileStep(3);
    showToast("Prompt generated and added to history");
  }

  function saveGeneratedPrompt() {
    if (!draft.generatedPrompt) return;
    const record: PromptRecord = {
      id: uid("saved"),
      title: makeTitle(draft.instruction || `${draft.category} prompt`),
      category: categoryToId[draft.category],
      categoryName: draft.category,
      generatedPrompt: draft.generatedPrompt,
      instruction: draft.instruction,
      provider: draft.targetAI === "Groq" ? "groq" : "gemini",
      model: draft.targetAI,
      createdAt: new Date().toISOString()
    };
    storage.savePrompt(record);
    setSaved(storage.getSaved());
    showToast("Prompt saved to My Library");
  }

  function openRecent(prompt: PromptRecord) {
    setDraft({
      ...defaultDraft,
      instruction: prompt.instruction,
      category: (prompt.categoryName as StudioCategory) || "Website & App",
      targetAI: prompt.model === "Groq" ? "Groq" : "Gemini",
      generatedPrompt: prompt.generatedPrompt
    });
    showToast("Recent prompt opened");
  }

  return (
    <div className="apple-minimal mx-auto max-w-7xl">
      <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-white sm:text-3xl">Create better prompts, faster.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7280] dark:text-slate-400 sm:text-base">
            Describe your idea, choose your preferences, and generate a structured AI-ready prompt.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#6B7280] shadow-sm dark:border-white/10 dark:bg-white/4 dark:text-slate-300">
          <span className={saveStatus === "saving" ? "h-2 w-2 rounded-full bg-amber-500" : "h-2 w-2 rounded-full bg-[#16A34A]"} />
          {saveStatus === "saving" ? "Saving draft" : "Draft saved locally"}
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/4 sm:p-5">
            <div className="mb-4 grid grid-cols-4 gap-2 md:hidden" aria-label="Prompt creation steps">
              {["Idea", "Prefs", "Format", "Generate"].map((step, index) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setMobileStep(index)}
                  className={`rounded-xl border px-2 py-2 text-xs font-semibold ${mobileStep === index ? "border-[#635BFF] bg-[#635BFF]/10 text-[#635BFF]" : "border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400"}`}
                >
                  {step}
                </button>
              ))}
            </div>

            <div className={mobileStep === 0 ? "block" : "hidden md:block"}>
              <label className="grid gap-2 text-sm font-semibold text-[#111827] dark:text-white">
                What do you want to create?
                <textarea
                  value={draft.instruction}
                  onChange={(event) => updateDraft("instruction", event.target.value)}
                  placeholder="Describe what you want to create..."
                  rows={7}
                  className="min-h-40 resize-none rounded-xl border border-slate-200 bg-[#F9FAFB] px-4 py-3 text-base font-normal leading-7 text-[#111827] outline-none transition placeholder:text-slate-400 focus:border-[#635BFF] focus:bg-white focus:ring-4 focus:ring-[#635BFF]/10 dark:border-white/10 dark:bg-[#0B1020] dark:text-white"
                />
              </label>
            </div>

            <div className={`mt-4 grid gap-3 md:grid-cols-3 ${mobileStep === 1 ? "block" : "hidden md:grid"}`}>
              <Select label="Category" value={draft.category} values={categories.map((item) => item.name)} onChange={(value) => updateDraft("category", value as StudioCategory)} />
              <Select label="Target AI" value={draft.targetAI} values={["ChatGPT", "Gemini", "Claude", "Groq"]} onChange={(value) => updateDraft("targetAI", value as TargetAI)} />
              <Select label="Prompt style" value={draft.style} values={["Professional", "Creative", "Detailed", "Beginner Friendly"]} onChange={(value) => updateDraft("style", value)} />
            </div>

            <div className={`mt-4 grid gap-4 md:hidden ${mobileStep === 2 ? "block" : "hidden"}`}>
              <Segmented label="Prompt depth" value={draft.depth} values={["Basic", "Detailed", "Expert"]} onChange={(value) => updateDraft("depth", value)} />
              <Input label="Tone" value={draft.tone} onChange={(value) => updateDraft("tone", value)} />
              <Select label="Output format" value={draft.format} values={["Prompt", "JSON", "Step-by-step", "Code Plan"]} onChange={(value) => updateDraft("format", value)} />
            </div>

            <div className={`mt-4 ${mobileStep === 3 ? "block" : "hidden md:block"}`}>
              <button
                type="button"
                onClick={generatePrompt}
                disabled={!draft.instruction.trim()}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#635BFF] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#554BEE] disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
              >
                <Sparkles size={18} />
                Generate Prompt
              </button>
            </div>
          </section>

          {draft.generatedPrompt ? (
            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/4 sm:p-5">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-semibold text-[#111827] dark:text-white">Generated prompt</h2>
                <button type="button" onClick={saveGeneratedPrompt} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/10">
                  <Save size={16} />
                  Save to library
                </button>
              </div>
              <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-[#F9FAFB] p-4 text-sm leading-6 text-[#111827] dark:border-white/10 dark:bg-[#0B1020] dark:text-slate-100">
                {draft.generatedPrompt}
              </pre>
            </section>
          ) : null}

          <section>
            <h2 className="mb-3 text-base font-semibold text-[#111827] dark:text-white">Quick categories</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {categories.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => updateDraft("category", category.name)}
                  className={`rounded-xl border bg-white p-4 text-left shadow-sm transition hover:border-[#635BFF]/50 dark:bg-white/4 ${
                    draft.category === category.name ? "border-[#635BFF] ring-4 ring-[#635BFF]/10" : "border-slate-200 dark:border-white/10"
                  }`}
                >
                  <category.icon size={20} className="text-[#635BFF]" />
                  <h3 className="mt-3 text-sm font-semibold text-[#111827] dark:text-white">{category.name}</h3>
                  <p className="mt-1 text-sm leading-5 text-[#6B7280] dark:text-slate-400">{category.description}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/4 sm:p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#111827] dark:text-white">Continue your work</h2>
                <p className="mt-1 text-sm text-[#6B7280] dark:text-slate-400">Recent prompts stored in this browser.</p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#16A34A]/10 px-3 py-1 text-xs font-bold text-[#16A34A]">
                <Check size={14} />
                {saved.length ? `${saved.length} saved locally` : "No saved prompts yet"}
              </div>
            </div>

            {history.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {history.slice(0, 4).map((prompt) => (
                  <article key={prompt.id} className="rounded-xl border border-slate-200 bg-[#F9FAFB] p-4 dark:border-white/10 dark:bg-[#0B1020]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-[#111827] dark:text-white">{prompt.title}</h3>
                        <p className="mt-1 text-sm text-[#6B7280] dark:text-slate-400">
                          {prompt.categoryName} · {timeAgo(prompt.createdAt)}
                        </p>
                      </div>
                      <button type="button" onClick={() => openRecent(prompt)} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10">
                        <ExternalLink size={15} />
                        Open
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-[#F9FAFB] p-6 text-center dark:border-white/15 dark:bg-[#0B1020]">
                <Search className="mx-auto text-slate-400" size={24} />
                <h3 className="mt-3 font-semibold text-[#111827] dark:text-white">No recent prompts yet</h3>
                <p className="mt-1 text-sm text-[#6B7280] dark:text-slate-400">Generate your first prompt from the command box above and it will appear here.</p>
              </div>
            )}
          </section>
        </div>

        <aside className="hidden space-y-5 md:block">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/4 sm:p-5">
            <h2 className="text-base font-semibold text-[#111827] dark:text-white">Prompt Controls</h2>
            <div className="mt-4 grid gap-4">
              <Select label="Target AI" value={draft.targetAI} values={["ChatGPT", "Gemini", "Claude", "Groq"]} onChange={(value) => updateDraft("targetAI", value as TargetAI)} />
              <Segmented label="Prompt depth" value={draft.depth} values={["Basic", "Detailed", "Expert"]} onChange={(value) => updateDraft("depth", value)} />
              <Input label="Tone" value={draft.tone} onChange={(value) => updateDraft("tone", value)} />
              <Select label="Output format" value={draft.format} values={["Prompt", "JSON", "Step-by-step", "Code Plan"]} onChange={(value) => updateDraft("format", value)} />
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/4 sm:p-5">
            <h2 className="text-base font-semibold text-[#111827] dark:text-white">Live structure</h2>
            <div className="mt-4 space-y-3 text-sm text-[#6B7280] dark:text-slate-400">
              {["Goal", "Context", "Requirements", "Constraints", "Output rules"].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#635BFF]" />
                  {item}
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Select({ label, value, values, onChange }: { label: string; value: string; values: string[]; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-[#111827] dark:text-white">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-[#111827] outline-none transition focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10 dark:border-white/10 dark:bg-[#0B1020] dark:text-white">
        {values.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </label>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-[#111827] dark:text-white">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-[#111827] outline-none transition focus:border-[#635BFF] focus:ring-4 focus:ring-[#635BFF]/10 dark:border-white/10 dark:bg-[#0B1020] dark:text-white" />
    </label>
  );
}

function Segmented({ label, value, values, onChange }: { label: string; value: string; values: string[]; onChange: (value: string) => void }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-[#111827] dark:text-white">{label}</p>
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-[#F9FAFB] p-1 dark:border-white/10 dark:bg-[#0B1020]">
        {values.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={`rounded-lg px-2 py-2 text-sm font-semibold transition ${value === item ? "bg-white text-[#635BFF] shadow-sm dark:bg-white/10 dark:text-white" : "text-[#6B7280] hover:text-[#111827] dark:text-slate-400 dark:hover:text-white"}`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

function buildPrompt(draft: StudioDraft) {
  return [
    `Create a ${draft.style.toLowerCase()} AI prompt for ${draft.targetAI}.`,
    "",
    `Goal: ${draft.instruction || "Ask the user for a clear project idea before generating the final prompt."}`,
    `Category: ${draft.category}`,
    `Depth: ${draft.depth}`,
    `Tone: ${draft.tone}`,
    `Output format: ${draft.format}`,
    "",
    "Include:",
    "- A precise role for the AI assistant",
    "- Clear project context and assumptions",
    "- Step-by-step requirements",
    "- Constraints, edge cases, and quality bar",
    "- A final output checklist"
  ].join("\n");
}

function timeAgo(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.round(diff / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}
