"use client";

import { ALargeSmall, Contrast } from "lucide-react";
import { useEffect, useState } from "react";
import { storage } from "@/lib/storage";

type AccessibilitySettings = {
  highContrast: boolean;
  fontSize: "normal" | "large";
};

export default function AccessibilityControls() {
  const [settings, setSettings] = useState<AccessibilitySettings>({ highContrast: false, fontSize: "normal" });

  useEffect(() => {
    const saved = storage.getAccessibility();
    setSettings(saved);
    applySettings(saved);
  }, []);

  function update(next: AccessibilitySettings) {
    setSettings(next);
    storage.setAccessibility(next);
    applySettings(next);
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Toggle high contrast mode"
        aria-pressed={settings.highContrast}
        onClick={() => update({ ...settings, highContrast: !settings.highContrast })}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 aria-pressed:border-slate-950 aria-pressed:bg-slate-950 aria-pressed:text-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:aria-pressed:border-white dark:aria-pressed:bg-white dark:aria-pressed:text-slate-950"
      >
        <Contrast size={18} />
      </button>
      <button
        type="button"
        aria-label="Toggle larger text"
        aria-pressed={settings.fontSize === "large"}
        onClick={() => update({ ...settings, fontSize: settings.fontSize === "large" ? "normal" : "large" })}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 aria-pressed:border-slate-950 aria-pressed:bg-slate-950 aria-pressed:text-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:aria-pressed:border-white dark:aria-pressed:bg-white dark:aria-pressed:text-slate-950"
      >
        <ALargeSmall size={19} />
      </button>
    </div>
  );
}

function applySettings(settings: AccessibilitySettings) {
  document.documentElement.classList.toggle("high-contrast", settings.highContrast);
  document.documentElement.classList.toggle("font-large", settings.fontSize === "large");
}
