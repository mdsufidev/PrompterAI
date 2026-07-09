"use client";

import { useEffect, useState } from "react";
import EmptyState from "@/components/EmptyState";
import SavedPromptCard from "@/components/SavedPromptCard";
import { useToast } from "@/components/Toast";
import { PageShell, SectionHeader } from "@/components/ui/apple";
import { storage } from "@/lib/storage";
import type { PromptRecord } from "@/types/prompt";

export default function HistoryPage() {
  const [prompts, setPrompts] = useState<PromptRecord[]>([]);
  const { showToast } = useToast();

  useEffect(() => setPrompts(storage.getHistory()), []);

  async function copyPrompt(prompt: PromptRecord) {
    await navigator.clipboard.writeText(prompt.generatedPrompt ?? prompt.prompt ?? "");
    showToast("Prompt copied");
  }

  function deletePrompt(id: string) {
    storage.deleteHistory(id);
    setPrompts(storage.getHistory());
    showToast("History item deleted");
  }

  function savePrompt(prompt: PromptRecord) {
    storage.savePrompt(prompt);
    showToast("Prompt saved");
  }

  return (
    <PageShell>
      <SectionHeader
        eyebrow="History"
        title="Prompt History"
        description="The latest generated prompts are stored locally in this browser."
        className="mb-8"
      />
      {prompts.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {prompts.map((prompt) => (
            <SavedPromptCard
              key={prompt.id}
              prompt={prompt}
              onOpen={() => copyPrompt(prompt)}
              onCopy={() => copyPrompt(prompt)}
              onSave={() => savePrompt(prompt)}
              onDelete={() => deletePrompt(prompt.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No prompt history yet" description="Generate a prompt and it will be added here automatically." />
      )}
    </PageShell>
  );
}
