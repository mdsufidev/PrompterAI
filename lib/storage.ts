"use client";

import type { PromptInput, PromptRecord } from "@/types/prompt";

const SAVED_KEY = "prompterai_saved_prompts";
const HISTORY_KEY = "prompterai_prompt_history";
const FORM_KEY = "prompterai_form_state";
const THEME_KEY = "prompterai_theme";
const ACCESSIBILITY_KEY = "prompterai_accessibility";
const FEEDBACK_KEY = "prompterai_prompt_feedback";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getSaved: () => readJson<PromptRecord[]>(SAVED_KEY, []),
  setSaved: (prompts: PromptRecord[]) => writeJson(SAVED_KEY, prompts),
  savePrompt: (prompt: PromptRecord) => {
    const prompts = storage.getSaved();
    storage.setSaved([prompt, ...prompts]);
  },
  deleteSaved: (id: string) => storage.setSaved(storage.getSaved().filter((item) => item.id !== id)),
  clearSaved: () => storage.setSaved([]),
  getHistory: () => readJson<PromptRecord[]>(HISTORY_KEY, []),
  setHistory: (prompts: PromptRecord[]) => writeJson(HISTORY_KEY, prompts.slice(0, 20)),
  addHistory: (prompt: PromptRecord) => storage.setHistory([prompt, ...storage.getHistory().filter((item) => (item.generatedPrompt ?? item.prompt) !== (prompt.generatedPrompt ?? prompt.prompt))]),
  deleteHistory: (id: string) => storage.setHistory(storage.getHistory().filter((item) => item.id !== id)),
  saveForm: (state: Partial<PromptInput>) => writeJson(FORM_KEY, state),
  getForm: () => readJson<Partial<PromptInput>>(FORM_KEY, {}),
  clearForm: () => {
    if (canUseStorage()) window.localStorage.removeItem(FORM_KEY);
  },
  getTheme: () => readJson<string>(THEME_KEY, "light"),
  setTheme: (theme: string) => writeJson(THEME_KEY, theme),
  getAccessibility: () => readJson<{ highContrast: boolean; fontSize: "normal" | "large" }>(ACCESSIBILITY_KEY, { highContrast: false, fontSize: "normal" }),
  setAccessibility: (settings: { highContrast: boolean; fontSize: "normal" | "large" }) => writeJson(ACCESSIBILITY_KEY, settings),
  getFeedback: () => readJson<Record<string, "like" | "dislike">>(FEEDBACK_KEY, {}),
  setFeedback: (feedback: Record<string, "like" | "dislike">) => writeJson(FEEDBACK_KEY, feedback),
  saveFeedback: (id: string, value: "like" | "dislike") => {
    storage.setFeedback({ ...storage.getFeedback(), [id]: value });
  }
};
