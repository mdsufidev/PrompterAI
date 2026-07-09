"use client";

import type { AIProviderName } from "@/types/prompt";

export default function ProviderBadge({ provider, fallbackUsed }: { provider?: AIProviderName; fallbackUsed?: boolean }) {
  if (!provider) {
    return (
      <span className="rounded-full border border-black/6 bg-[#f5f5f7] px-3 py-1 text-xs font-semibold text-[#6e6e73]">
        Ready
      </span>
    );
  }

  return (
    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
      {fallbackUsed ? "Groq Fallback" : "Gemini"}
    </span>
  );
}
