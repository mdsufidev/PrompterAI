"use client";

import { Loader2 } from "lucide-react";
import type { AIProviderName } from "@/types/prompt";

export default function GenerationStatus({
  isLoading,
  prompt,
  provider,
  fallbackUsed
}: {
  isLoading: boolean;
  prompt: string;
  provider?: AIProviderName;
  fallbackUsed?: boolean;
}) {
  if (isLoading) {
    return (
      <p className="mt-1 inline-flex items-center gap-2 text-sm text-[#6e6e73]">
        <Loader2 size={14} className="animate-spin" />
        Generating a polished prompt...
      </p>
    );
  }

  if (!prompt) {
    return <p className="mt-1 text-sm text-[#6e6e73]">Your copy-ready prompt will appear here.</p>;
  }

  return (
    <div className="mt-1 text-sm text-[#6e6e73]">
      <p>Generated successfully</p>
      <p>{provider === "groq" || fallbackUsed ? "Generated using Groq fallback" : "Powered by Gemini"}</p>
    </div>
  );
}
