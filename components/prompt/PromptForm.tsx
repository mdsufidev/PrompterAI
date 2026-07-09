"use client";

import { RotateCcw, ShieldCheck, Sparkles, Trash2, Wand2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AdvancedOptions, { defaultOptions } from "@/components/AdvancedOptions";
import CategoryCard from "@/components/CategoryCard";
import PromptOutput from "@/components/prompt/PromptOutput";
import { useToast } from "@/components/Toast";
import { categories, getCategory } from "@/lib/categories";
import { storage } from "@/lib/storage";
import { makeTitle, uid } from "@/lib/utils";
import type { AIProviderName, GeneratePromptApiError, GeneratePromptApiResponse, PromptCategoryId, PromptOptions, PromptRecord } from "@/types/prompt";

const friendlyError = "Prompt generation is temporarily unavailable. Please try again in a moment.";

export default function PromptForm() {
  const [category, setCategory] = useState<PromptCategoryId | "">("");
  const [instruction, setInstruction] = useState("");
  const [options, setOptions] = useState<PromptOptions>(defaultOptions);
  const [extraContext, setExtraContext] = useState("");
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<AIProviderName | undefined>();
  const [fallbackUsed, setFallbackUsed] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<PromptRecord | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const { showToast } = useToast();

  const selected = useMemo(() => (category ? getCategory(category) : undefined), [category]);
  const canGenerate = Boolean(category && instruction.trim().length >= 10 && !isLoading && cooldown === 0);

  useEffect(() => {
    const saved = storage.getForm();
    if (saved.category) setCategory(saved.category);
    if (saved.instruction) setInstruction(saved.instruction);
    if (saved.options) setOptions({ ...defaultOptions, ...saved.options });
    if (saved.extraContext) setExtraContext(saved.extraContext);
  }, []);

  useEffect(() => {
    storage.saveForm({ category: category || undefined, instruction, options, extraContext });
  }, [category, instruction, options, extraContext]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function runGenerate() {
    await submitGenerate(instruction.trim(), extraContext.trim());
  }

  async function improveGeneratedPrompt() {
    if (!prompt) return;
    const promptExcerpt = prompt.slice(0, 4300);
    const codingGuard =
      category === "coding"
        ? "\n\nImportant for coding prompts: preserve and strengthen the requirement for actual implementation code. The refined prompt must tell the AI to return complete code blocks with file path comments, architecture notes, edge cases, and tests. Do not turn the output into only an explanation or plan."
        : "";
    await submitGenerate(
      `Improve this generated prompt so it is clearer, more specific, easier to reuse, and better structured. Preserve the user's original intent.${codingGuard}\n\nCurrent prompt:\n${promptExcerpt}`,
      extraContext.trim()
    );
  }

  async function submitGenerate(activeInstruction: string, activeExtraContext: string) {
    setTouched(true);
    setError("");
    if (!canGenerate || !category || !selected) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/generate-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: selected.name,
          instruction: activeInstruction.slice(0, 5000),
          options,
          extraContext: activeExtraContext
        })
      });

      const data = (await response.json()) as GeneratePromptApiResponse | GeneratePromptApiError;
      if (!data.success) {
        if (data.error.code === "RATE_LIMITED") {
          setCooldown(data.error.retryAfterSeconds ?? 60);
          setError(`Too many generations. Try again in ${data.error.retryAfterSeconds ?? 60} seconds.`);
        } else {
          setError(friendlyError);
        }
        showToast(data.error.code === "RATE_LIMITED" ? "Rate limit reached" : friendlyError, "info");
        return;
      }

      const record: PromptRecord = {
        id: uid(),
        title: makeTitle(activeInstruction),
        category,
        categoryName: selected.name,
        prompt: data.prompt,
        generatedPrompt: data.prompt,
        instruction: activeInstruction.slice(0, 5000),
        provider: data.provider,
        model: data.model,
        createdAt: data.generatedAt
      };

      setPrompt(data.prompt);
      setProvider(data.provider);
      setFallbackUsed(data.fallbackUsed);
      setCurrentRecord(record);
      storage.addHistory(record);
      showToast(getProviderToast(data.provider, data.fallbackUsed));
    } catch {
      setError(friendlyError);
      showToast(friendlyError, "info");
    } finally {
      setIsLoading(false);
    }
  }

  function resetForm() {
    setCategory("");
    setInstruction("");
    setOptions(defaultOptions);
    setExtraContext("");
    setPrompt("");
    setProvider(undefined);
    setFallbackUsed(false);
    setCurrentRecord(undefined);
    setError("");
    storage.clearForm();
    showToast("Form reset", "info");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.85fr)]">
      <div className="grid gap-5">
        <section className="rounded-[28px] border border-black/6 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#1d1d1f]">Prompt Generator</h1>
              <p className="mt-1 text-sm text-[#6e6e73]">Create polished prompts with Gemini first and Groq fallback when needed.</p>
            </div>
            <button type="button" onClick={resetForm} aria-label="Reset prompt form" className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white px-3 py-2 text-sm font-semibold hover:bg-[#fbfbfd]">
              <RotateCcw size={16} /> Reset
            </button>
          </div>
          <div className="mb-4 flex items-start gap-2 rounded-[20px] border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            <ShieldCheck className="mt-0.5 shrink-0" size={16} />
            <p>Your prompt is sent securely to the selected AI provider only to generate your result. API keys are never exposed in your browser.</p>
          </div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#86868b]">Step 1: Category</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((item) => (
              <CategoryCard key={item.id} category={item} active={category === item.id} onClick={() => setCategory(item.id)} />
            ))}
          </div>
          {touched && !category ? <p className="mt-3 text-sm font-medium text-red-600">Choose a category to continue.</p> : null}
        </section>

        <section className="rounded-[28px] border border-black/6 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[#86868b]">Step 2: Basic Instruction</h2>
            <span className="text-xs text-[#86868b]">{instruction.length.toLocaleString()} / 5,000</span>
          </div>
          <textarea
            value={instruction}
            onChange={(event) => setInstruction(event.target.value.slice(0, 5000))}
            rows={7}
            placeholder={selected?.placeholder ?? "Choose a category first, then describe what you want in simple language."}
            className="w-full resize-y rounded-[20px] border border-black/8 bg-[#fbfbfd] p-4 text-sm leading-6 text-[#1d1d1f] outline-none transition placeholder:text-[#86868b] focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => selected && setInstruction(selected.sample)} disabled={!selected} aria-label="Try an example instruction" className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white px-3 py-2 text-sm font-semibold hover:bg-[#fbfbfd] disabled:cursor-not-allowed disabled:opacity-50">
              <Wand2 size={16} /> Try an Example
            </button>
            <button type="button" onClick={() => setInstruction("")} aria-label="Clear instruction" className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white px-3 py-2 text-sm font-semibold hover:bg-[#fbfbfd]">
              <Trash2 size={16} /> Clear
            </button>
          </div>
          {touched && instruction.trim().length < 10 ? <p className="mt-3 text-sm font-medium text-red-600">Add a basic instruction with at least 10 characters.</p> : null}
        </section>

        <AdvancedOptions category={category} options={options} onChange={setOptions} extraContext={extraContext} setExtraContext={setExtraContext} />

        <button
          type="button"
          onClick={runGenerate}
          disabled={!canGenerate}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1d1d1f] px-6 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-black hover:shadow-md disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-55"
        >
          <Sparkles size={18} />
          {isLoading ? "Generating..." : cooldown > 0 ? `Try again in ${cooldown}s` : "Generate Prompt"}
        </button>
      </div>
      <PromptOutput prompt={prompt} isLoading={isLoading} record={currentRecord} provider={provider} fallbackUsed={fallbackUsed} error={error} onPromptChange={setPrompt} onRegenerate={runGenerate} onImprove={improveGeneratedPrompt} />
    </div>
  );
}

function getProviderToast(provider: AIProviderName, fallbackUsed: boolean) {
  if (fallbackUsed) {
    return provider === "gemini" ? "Generated using Gemini fallback" : "Generated using Groq fallback";
  }

  return provider === "groq" ? "Prompt generated with Groq" : "Prompt generated with Gemini";
}
