"use client";

import { Copy, Download, Pencil, RefreshCw, Save, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";

export default function PromptActions({
  disabled,
  editing,
  onCopy,
  onSave,
  onEdit,
  onDownloadTxt,
  onDownloadMd,
  onRegenerate,
  onImprove,
  onFeedback,
  feedback
}: {
  disabled: boolean;
  editing: boolean;
  onCopy: () => void;
  onSave: () => void;
  onEdit: () => void;
  onDownloadTxt: () => void;
  onDownloadMd: () => void;
  onRegenerate: () => void;
  onImprove: () => void;
  onFeedback: (value: "like" | "dislike") => void;
  feedback?: "like" | "dislike";
}) {
  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-full border border-black/8 bg-white px-3 py-2 text-sm font-semibold text-[#1d1d1f] transition hover:-translate-y-0.5 hover:bg-[#fbfbfd] hover:shadow-sm aria-pressed:border-[#0071e3] aria-pressed:bg-[#0071e3]/10 aria-pressed:text-[#0071e3] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-50";

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <button type="button" aria-label="Copy generated prompt" disabled={disabled} onClick={onCopy} className={buttonClass}>
        <Copy size={16} /> Copy
      </button>
      <button type="button" aria-label="Save generated prompt" disabled={disabled} onClick={onSave} className={buttonClass}>
        <Save size={16} /> Save
      </button>
      <button type="button" aria-label={editing ? "Preview generated prompt" : "Edit generated prompt"} disabled={disabled} onClick={onEdit} className={buttonClass}>
        <Pencil size={16} /> {editing ? "Preview" : "Edit"}
      </button>
      <button type="button" aria-label="Download generated prompt as TXT" disabled={disabled} onClick={onDownloadTxt} className={buttonClass}>
        <Download size={16} /> TXT
      </button>
      <button type="button" aria-label="Download generated prompt as Markdown" disabled={disabled} onClick={onDownloadMd} className={buttonClass}>
        <Download size={16} /> MD
      </button>
      <button type="button" aria-label="Regenerate prompt" disabled={disabled} onClick={onRegenerate} className={buttonClass}>
        <RefreshCw size={16} /> Regenerate
      </button>
      <button type="button" aria-label="Improve generated prompt" disabled={disabled} onClick={onImprove} className={buttonClass}>
        <Sparkles size={16} /> Improve
      </button>
      <button type="button" aria-label="Like generated prompt" aria-pressed={feedback === "like"} disabled={disabled} onClick={() => onFeedback("like")} className={buttonClass}>
        <ThumbsUp size={16} /> Like
      </button>
      <button type="button" aria-label="Dislike generated prompt" aria-pressed={feedback === "dislike"} disabled={disabled} onClick={() => onFeedback("dislike")} className={buttonClass}>
        <ThumbsDown size={16} /> Dislike
      </button>
    </div>
  );
}
