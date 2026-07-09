"use client";

import { Copy, Save, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { PromptRecord } from "@/types/prompt";

export default function SavedPromptCard({
  prompt,
  onCopy,
  onDelete,
  onOpen,
  onSave
}: {
  prompt: PromptRecord;
  onCopy: () => void;
  onDelete?: () => void;
  onOpen: () => void;
  onSave?: () => void;
}) {
  const promptText = prompt.generatedPrompt ?? prompt.prompt ?? "";

  return (
    <article className="rounded-[26px] border border-black/6 bg-white/85 p-5 shadow-sm backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_45px_rgba(0,0,0,0.07)]">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#0071e3]">{prompt.categoryName}</p>
          <h2 className="mt-1 line-clamp-2 font-semibold text-[#1d1d1f]">{prompt.title}</h2>
        </div>
        <span className="shrink-0 text-xs text-[#86868b]">{formatDate(prompt.createdAt)}</span>
      </div>
      <p className="line-clamp-3 text-sm leading-6 text-[#6e6e73]">{promptText}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={onOpen} className="rounded-full bg-[#1d1d1f] px-3 py-2 text-sm font-semibold text-white hover:bg-black">Open</button>
        <button onClick={onCopy} className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white px-3 py-2 text-sm font-semibold hover:bg-[#fbfbfd]"><Copy size={15} />Copy</button>
        {onSave ? <button onClick={onSave} className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white px-3 py-2 text-sm font-semibold hover:bg-[#fbfbfd]"><Save size={15} />Save</button> : null}
        {onDelete ? <button onClick={onDelete} className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"><Trash2 size={15} />Delete</button> : null}
      </div>
    </article>
  );
}
