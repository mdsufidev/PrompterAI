"use client";

import { useEffect, useState } from "react";
import GenerationStatus from "@/components/prompt/GenerationStatus";
import PromptActions from "@/components/prompt/PromptActions";
import ProviderBadge from "@/components/prompt/ProviderBadge";
import { useToast } from "@/components/Toast";
import { storage } from "@/lib/storage";
import { downloadFile, makeTitle } from "@/lib/utils";
import type { AIProviderName, PromptRecord } from "@/types/prompt";

export default function PromptOutput({
  prompt,
  isLoading,
  record,
  provider,
  fallbackUsed,
  error,
  onPromptChange,
  onRegenerate,
  onImprove
}: {
  prompt: string;
  isLoading: boolean;
  record?: PromptRecord;
  provider?: AIProviderName;
  fallbackUsed?: boolean;
  error?: string;
  onPromptChange: (value: string) => void;
  onRegenerate: () => void;
  onImprove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [feedback, setFeedback] = useState<"like" | "dislike" | undefined>();
  const { showToast } = useToast();

  useEffect(() => {
    if (!record) {
      setFeedback(undefined);
      return;
    }
    setFeedback(storage.getFeedback()[record.id]);
  }, [record]);

  async function copyPrompt() {
    if (!prompt) return;
    await navigator.clipboard.writeText(prompt);
    showToast("Prompt copied");
  }

  function savePrompt() {
    if (!prompt || !record) return;
    storage.savePrompt({ ...record, title: title.trim() || makeTitle(record.instruction), generatedPrompt: prompt, prompt });
    showToast("Prompt saved");
  }

  function download(ext: "txt" | "md") {
    if (!prompt) return;
    downloadFile(`prompterai-${Date.now()}.${ext}`, prompt, ext === "md" ? "text/markdown" : "text/plain");
    showToast(`Downloaded as ${ext.toUpperCase()}`);
  }

  function saveFeedback(value: "like" | "dislike") {
    if (!record) return;
    setFeedback(value);
    storage.saveFeedback(record.id, value);
    showToast(value === "like" ? "Feedback saved" : "Feedback noted", "info");
  }

  return (
    <section className="sticky top-24 rounded-[28px] border border-black/6 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#1d1d1f]">Generated Prompt</h2>
          <GenerationStatus isLoading={isLoading} prompt={prompt} provider={provider} fallbackUsed={fallbackUsed} />
          {prompt ? <p className="mt-1 text-xs text-[#86868b]">{prompt.length.toLocaleString()} characters</p> : null}
        </div>
        <ProviderBadge provider={provider} fallbackUsed={fallbackUsed} />
      </div>

      {error ? (
        <div className="mb-4 rounded-[20px] border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <button type="button" onClick={onRegenerate} className="mt-3 rounded-full border border-red-200 bg-white px-3 py-1.5 font-semibold hover:bg-red-100">
            Retry
          </button>
        </div>
      ) : null}

      {prompt ? (
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Prompt title before saving"
          className="mb-3 h-11 w-full rounded-2xl border border-black/8 bg-[#fbfbfd] px-3 text-sm outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10"
        />
      ) : null}

      <div className="min-h-115 rounded-[22px] border border-black/6 bg-[#fbfbfd] p-4">
        {isLoading ? (
          <div className="grid gap-3" aria-label="Loading generated prompt">
            <div className="skeleton h-5 w-3/4 rounded-full" />
            <div className="skeleton h-5 w-full rounded-full" />
            <div className="skeleton h-5 w-5/6 rounded-full" />
            <div className="skeleton mt-4 h-32 w-full rounded-[20px]" />
            <div className="skeleton h-5 w-4/6 rounded-full" />
          </div>
        ) : prompt ? (
          editing ? (
            <textarea value={prompt} onChange={(event) => onPromptChange(event.target.value)} className="h-110 w-full resize-y bg-transparent text-sm leading-6 outline-none" aria-label="Edit generated prompt" />
          ) : (
            <pre className="whitespace-pre-wrap wrap-break-word text-sm leading-6 text-[#1d1d1f]">{prompt}</pre>
          )
        ) : (
          <div className="flex h-105 items-center justify-center text-center text-sm text-[#6e6e73]">
            <div>
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0071e3] shadow-sm">AI</div>
              <p className="font-semibold text-[#1d1d1f]">No prompt generated yet</p>
              <p className="mt-2 max-w-xs leading-6">Select a category, write your instruction, and generate a polished prompt.</p>
            </div>
          </div>
        )}
      </div>

      {prompt ? (
        <div className="mt-4">
          <PromptActions
            disabled={isLoading}
            editing={editing}
            onCopy={copyPrompt}
            onSave={savePrompt}
            onEdit={() => setEditing((value) => !value)}
            onDownloadTxt={() => download("txt")}
            onDownloadMd={() => download("md")}
            onRegenerate={onRegenerate}
            onImprove={onImprove}
            onFeedback={saveFeedback}
            feedback={feedback}
          />
        </div>
      ) : null}
    </section>
  );
}
