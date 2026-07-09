"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Clipboard, Download, Eye, EyeOff, FileText, Loader2, RefreshCw, Search, X } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { useToast } from "@/components/Toast";
import { Button, Card, FormSelect, PageShell, SectionHeader } from "@/components/ui/apple";
import { useAuth } from "@/context/AuthContext";
import { listPrompts, updatePromptStatus } from "@/lib/database";
import { downloadFile, formatDate } from "@/lib/utils";
import type { Prompt, PromptStatus } from "@/types/database";

const statuses: Array<"all" | PromptStatus> = ["all", "published", "draft", "archived"];

function getStatusLabel(status: PromptStatus) {
  if (status === "published") return "Public";
  if (status === "draft") return "Private";
  return "Archived";
}

export default function PromptsPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<(typeof statuses)[number]>("all");
  const [loading, setLoading] = useState(true);

  const loadPrompts = useCallback(async () => {
    if (!user) {
      setPrompts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await listPrompts();
      setPrompts(data.prompts.filter((prompt) => prompt.user.firebaseUid === user.uid));
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Your prompts could not be loaded.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast, user]);

  useEffect(() => {
    if (!authLoading) void loadPrompts();
  }, [authLoading, loadPrompts]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return prompts.filter((prompt) => {
      const matchesStatus = status === "all" || prompt.status === status;
      const searchable = `${prompt.title} ${prompt.category.categoryName} ${prompt.systemPrompt}`.toLowerCase();
      return matchesStatus && searchable.includes(normalizedQuery);
    });
  }, [prompts, query, status]);

  async function copyPrompt(prompt: Prompt) {
    await navigator.clipboard.writeText(prompt.systemPrompt);
    showToast("Prompt copied.");
  }

  async function togglePromptVisibility(prompt: Prompt) {
    const nextStatus: PromptStatus = prompt.status === "published" ? "draft" : "published";

    try {
      await updatePromptStatus({ promptId: prompt.id, status: nextStatus });
      setPrompts((current) => current.map((item) => (item.id === prompt.id ? { ...item, status: nextStatus } : item)));
      setSelectedPrompt((current) => (current?.id === prompt.id ? { ...current, status: nextStatus } : current));
      showToast(nextStatus === "published" ? "Prompt is public now." : "Prompt is private now.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Prompt visibility could not be updated.", "error");
    }
  }

  if (!authLoading && !user) {
    return (
      <PageShell>
        <EmptyState title="Log in to view your prompts" description="Database prompts are attached to your Firebase account." />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader eyebrow="Library" title="Your Prompts" description="Browse, search, copy, and export prompts saved to your database account." />
        <Button type="button" variant="secondary" onClick={loadPrompts} disabled={loading || authLoading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          Refresh
        </Button>
      </div>

      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_220px]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b]" size={18} />
          <span className="sr-only">Search prompts</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search prompt title, category, or content" className="h-12 w-full rounded-2xl border border-black/8 bg-white pl-10 pr-3 text-[16px] text-[#1d1d1f] outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 sm:text-sm" />
        </label>
        <FormSelect label="Status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
          {statuses.map((item) => (
            <option key={item} value={item}>{item === "all" ? "All statuses" : getStatusLabel(item)}</option>
          ))}
        </FormSelect>
      </div>

      {loading ? (
        <Card className="flex min-h-64 items-center justify-center">
          <Loader2 className="animate-spin text-[#0071e3]" size={28} />
        </Card>
      ) : filtered.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((prompt) => (
            <Card key={prompt.id} className="grid gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#0071e3]">{prompt.category.categoryName}</p>
                  <h2 className="mt-1 line-clamp-2 font-semibold text-[#1d1d1f] dark:text-neutral-100">{prompt.title}</h2>
                </div>
                <span className="rounded-full bg-[#f5f5f7] px-3 py-1 text-xs font-semibold text-[#6e6e73] dark:bg-neutral-950 dark:text-neutral-300">{getStatusLabel(prompt.status)}</span>
              </div>
              <p className="line-clamp-4 text-sm leading-6 text-[#6e6e73] dark:text-neutral-400">{prompt.systemPrompt}</p>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#86868b]">
                <span>Likes: {prompt.likesCount}</span>
                <span className="text-right">{formatDate(prompt.createdAt)}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" className="px-4" onClick={() => setSelectedPrompt(prompt)}>
                  <FileText size={16} />
                  Open
                </Button>
                <Button type="button" variant="secondary" className="px-4" onClick={() => copyPrompt(prompt)}>
                  <Clipboard size={16} />
                  Copy
                </Button>
                <Button type="button" variant="secondary" className="px-4" onClick={() => togglePromptVisibility(prompt)}>
                  {prompt.status === "published" ? <EyeOff size={16} /> : <Eye size={16} />}
                  {prompt.status === "published" ? "Make private" : "Make public"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="No prompts found" description="Save a prompt from the generator or adjust your search and filters." />
      )}

      {selectedPrompt ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[88vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-black/8 bg-white shadow-[0_24px_80px_rgba(0,0,0,0.18)] dark:border-white/10 dark:bg-neutral-950">
            <div className="flex items-start justify-between gap-4 border-b border-black/6 p-5 dark:border-white/10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0071e3]">{selectedPrompt.category.categoryName}</p>
                <h2 className="mt-1 text-lg font-semibold text-[#1d1d1f] dark:text-neutral-100">{selectedPrompt.title}</h2>
              </div>
              <button type="button" onClick={() => setSelectedPrompt(null)} className="rounded-full p-2 text-[#1d1d1f] hover:bg-[#f5f5f7] dark:text-neutral-100 dark:hover:bg-white/10" aria-label="Close prompt">
                <X size={18} />
              </button>
            </div>
            <pre className="max-h-[58vh] overflow-auto whitespace-pre-wrap wrap-break-word bg-[#fbfbfd] p-5 text-sm leading-6 text-[#1d1d1f] dark:bg-neutral-900 dark:text-neutral-100">{selectedPrompt.systemPrompt}</pre>
            <div className="flex flex-wrap gap-2 border-t border-black/6 p-5 dark:border-white/10">
              <Button type="button" onClick={() => copyPrompt(selectedPrompt)}>
                <Clipboard size={16} />
                Copy prompt
              </Button>
              <Button type="button" variant="secondary" onClick={() => downloadFile(`${selectedPrompt.title}.txt`, selectedPrompt.systemPrompt)}>
                <Download size={16} />
                Download
              </Button>
              <Button type="button" variant="secondary" onClick={() => togglePromptVisibility(selectedPrompt)}>
                {selectedPrompt.status === "published" ? <EyeOff size={16} /> : <Eye size={16} />}
                {selectedPrompt.status === "published" ? "Make private" : "Make public"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}
