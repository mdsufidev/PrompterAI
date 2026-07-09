"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import SavedPromptCard from "@/components/SavedPromptCard";
import { useToast } from "@/components/Toast";
import { Button, Card, FormSelect, PageShell, SectionHeader } from "@/components/ui/apple";
import { useAuth } from "@/context/AuthContext";
import { categories } from "@/lib/categories";
import { listPrompts } from "@/lib/database";
import { storage } from "@/lib/storage";
import type { Prompt } from "@/types/database";
import type { PromptRecord } from "@/types/prompt";

type SavedPromptSource = "local" | "database";
type SavedPromptView = PromptRecord & {
  source: SavedPromptSource;
};

const databaseCategoryMap: Record<string, PromptRecord["category"]> = {
  "website-app": "design",
  coding: "coding",
  "image-generation": "image",
  "resume-career": "resume",
  marketing: "marketing",
  "video-script": "video",
  study: "study",
  business: "business"
};

function toSavedPromptView(prompt: Prompt): SavedPromptView {
  return {
    id: `database-${prompt.id}`,
    title: prompt.title,
    category: databaseCategoryMap[prompt.category.slug] ?? "custom",
    categoryName: prompt.category.categoryName,
    generatedPrompt: prompt.systemPrompt,
    prompt: prompt.systemPrompt,
    instruction: prompt.variables ?? "",
    provider: "gemini",
    model: "Data Connect",
    createdAt: prompt.createdAt,
    source: "database"
  };
}

export default function SavedPage() {
  const { user, loading: authLoading } = useAuth();
  const [prompts, setPrompts] = useState<SavedPromptView[]>([]);
  const [loadingDatabasePrompts, setLoadingDatabasePrompts] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [openPrompt, setOpenPrompt] = useState<SavedPromptView | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    async function loadSavedPrompts() {
      const localPrompts: SavedPromptView[] = storage.getSaved().map((prompt) => ({ ...prompt, source: "local" }));

      if (authLoading) {
        setPrompts(localPrompts);
        return;
      }

      if (!user) {
        setPrompts(localPrompts);
        setLoadingDatabasePrompts(false);
        return;
      }

      setLoadingDatabasePrompts(true);

      try {
        const data = await listPrompts();
        const databasePrompts = data.prompts
          .filter((prompt) => prompt.user.firebaseUid === user.uid)
          .map(toSavedPromptView);

        setPrompts([...databasePrompts, ...localPrompts]);
      } catch (error) {
        setPrompts(localPrompts);
        showToast(error instanceof Error ? error.message : "Database prompts could not be loaded.", "error");
      } finally {
        setLoadingDatabasePrompts(false);
      }
    }

    void loadSavedPrompts();
  }, [authLoading, showToast, user]);

  const filtered = useMemo(() => {
    return prompts.filter((prompt) => {
      const matchesCategory = filter === "all" || prompt.category === filter;
      const text = `${prompt.title} ${prompt.categoryName} ${prompt.generatedPrompt ?? prompt.prompt ?? ""}`.toLowerCase();
      return matchesCategory && text.includes(query.toLowerCase());
    });
  }, [prompts, query, filter]);

  async function copyPrompt(prompt: SavedPromptView) {
    await navigator.clipboard.writeText(prompt.generatedPrompt ?? prompt.prompt ?? "");
    showToast("Prompt copied");
  }

  function deletePrompt(id: string) {
    storage.deleteSaved(id);
    setPrompts((current) => current.filter((prompt) => prompt.id !== id));
    setOpenPrompt(null);
    showToast("Prompt deleted");
  }

  function clearAll() {
    storage.clearSaved();
    setPrompts((current) => current.filter((prompt) => prompt.source === "database"));
    setConfirmClear(false);
    showToast("Local saved prompts cleared");
  }

  return (
    <PageShell>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader eyebrow="Library" title="Saved Prompts" description="Search, open, and copy prompts saved locally or in your database account." />
        {prompts.some((prompt) => prompt.source === "local") ? (
          <Button type="button" variant="danger" onClick={() => setConfirmClear(true)}>
            Clear local prompts
          </Button>
        ) : null}
      </div>
      {loadingDatabasePrompts ? <p className="mb-4 text-sm font-semibold text-[#6e6e73]">Loading database prompts...</p> : null}
      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_240px]">
        <label className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search saved prompts" className="h-11 w-full rounded-2xl border border-black/8 bg-white pl-10 pr-3 outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10" />
        </label>
        <FormSelect label="Filter category" value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </FormSelect>
      </div>
      {filtered.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((prompt) => (
            <SavedPromptCard
              key={prompt.id}
              prompt={prompt}
              onOpen={() => setOpenPrompt(prompt)}
              onCopy={() => copyPrompt(prompt)}
              onDelete={prompt.source === "local" ? () => deletePrompt(prompt.id) : undefined}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No saved prompts found" description="Generate a prompt, click Save, and it will appear here after database sync." />
      )}
      {openPrompt ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-[28px] border border-black/8 bg-white shadow-[0_24px_80px_rgba(0,0,0,0.18)]">
            <div className="flex items-center justify-between border-b border-black/6 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0071e3]">{openPrompt.categoryName}</p>
                <h2 className="font-semibold text-[#1d1d1f]">{openPrompt.title}</h2>
              </div>
              <button onClick={() => setOpenPrompt(null)} className="rounded-full p-2 hover:bg-[#f5f5f7]" aria-label="Close prompt"><X size={18} /></button>
            </div>
            <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap wrap-break-word bg-[#fbfbfd] p-5 text-sm leading-6 text-[#1d1d1f]">{openPrompt.generatedPrompt ?? openPrompt.prompt ?? ""}</pre>
            <div className="flex gap-2 border-t border-black/6 p-5">
              <Button type="button" onClick={() => copyPrompt(openPrompt)}>Copy prompt</Button>
              {openPrompt.source === "local" ? <Button type="button" variant="danger" onClick={() => deletePrompt(openPrompt.id)}>Delete</Button> : null}
            </div>
          </div>
        </div>
      ) : null}
      {confirmClear ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-[#1d1d1f]">Clear local saved prompts?</h2>
            <p className="mt-2 text-sm leading-6 text-[#6e6e73]">This removes only prompts saved in this browser. Database prompts stay in your account.</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setConfirmClear(false)}>Cancel</Button>
              <Button type="button" variant="danger" onClick={clearAll}>Clear all</Button>
            </div>
          </Card>
        </div>
      ) : null}
    </PageShell>
  );
}
