"use client";

import { useEffect, useState } from "react";
import { Bell, LogOut, Moon, Palette, Shield, Sun, Trash2, Type } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { Button, Card, PageShell, SectionHeader } from "@/components/ui/apple";
import { useAuth } from "@/context/AuthContext";

type Theme = "light" | "dark";
type TextSize = "normal" | "large";

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

function applyTextSize(textSize: TextSize) {
  document.documentElement.classList.toggle("font-large", textSize === "large");
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [theme, setTheme] = useState<Theme>("light");
  const [textSize, setTextSize] = useState<TextSize>("normal");
  const [emailUpdates, setEmailUpdates] = useState(false);
  const [saveHistory, setSaveHistory] = useState(true);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("theme");
    const normalizedTheme: Theme = savedTheme === "dark" ? "dark" : "light";
    const savedTextSize = window.localStorage.getItem("prompterai_text_size") === "large" ? "large" : "normal";
    const savedEmailUpdates = window.localStorage.getItem("prompterai_email_updates") === "true";
    const savedHistory = window.localStorage.getItem("prompterai_save_history") !== "false";

    setTheme(normalizedTheme);
    setTextSize(savedTextSize);
    setEmailUpdates(savedEmailUpdates);
    setSaveHistory(savedHistory);
    applyTheme(normalizedTheme);
    applyTextSize(savedTextSize);
  }, []);

  function updateTheme(next: Theme) {
    setTheme(next);
    window.localStorage.setItem("theme", next);
    window.localStorage.setItem("prompterai_theme", JSON.stringify(next));
    applyTheme(next);
  }

  function updateTextSize(next: TextSize) {
    setTextSize(next);
    window.localStorage.setItem("prompterai_text_size", next);
    applyTextSize(next);
  }

  function updateEmailUpdates(next: boolean) {
    setEmailUpdates(next);
    window.localStorage.setItem("prompterai_email_updates", String(next));
  }

  function updateSaveHistory(next: boolean) {
    setSaveHistory(next);
    window.localStorage.setItem("prompterai_save_history", String(next));
  }

  function clearLocalData() {
    window.localStorage.removeItem("prompterai_saved_prompts");
    window.localStorage.removeItem("prompterai_prompt_history");
    window.localStorage.removeItem("prompterai_form_state");
    showToast("Local PrompterAI data cleared.");
  }

  async function signOut() {
    await logout();
    showToast("Logged out successfully.");
    router.push("/");
  }

  return (
    <PageShell>
      <div className="mb-8">
        <SectionHeader eyebrow="Account" title="Settings" description="Tune the PrompterAI interface, privacy behavior, and local data controls." />
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.66fr_0.34fr]">
        <div className="grid gap-5">
          <Card className="p-6">
            <SettingsHeader icon={<Palette size={19} />} title="Appearance" description="Control how the workspace looks on this device." />
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <SegmentButton active={theme === "light"} icon={<Sun size={18} />} title="Light" description="Bright interface" onClick={() => updateTheme("light")} />
              <SegmentButton active={theme === "dark"} icon={<Moon size={18} />} title="Dark" description="Low-light interface" onClick={() => updateTheme("dark")} />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <SegmentButton active={textSize === "normal"} icon={<Type size={18} />} title="Normal text" description="Default density" onClick={() => updateTextSize("normal")} />
              <SegmentButton active={textSize === "large"} icon={<Type size={18} />} title="Large text" description="Roomier reading" onClick={() => updateTextSize("large")} />
            </div>
          </Card>

          <Card className="p-6">
            <SettingsHeader icon={<Bell size={19} />} title="Preferences" description="Choose how PrompterAI behaves while you work." />
            <div className="mt-5 grid gap-3">
              <ToggleRow title="Email updates" description="Store your preference for product and account updates." checked={emailUpdates} onChange={updateEmailUpdates} />
              <ToggleRow title="Save prompt history" description="Keep generated prompts in this browser history." checked={saveHistory} onChange={updateSaveHistory} />
            </div>
          </Card>
        </div>

        <div className="grid gap-5 self-start">
          <Card className="p-6">
            <SettingsHeader icon={<Shield size={19} />} title="Account" description={user?.email ?? "Not signed in"} />
            <div className="mt-5 grid gap-2">
              <Button type="button" variant="danger" onClick={clearLocalData}>
                <Trash2 size={16} />
                Clear local data
              </Button>
              <Button type="button" onClick={signOut} disabled={!user}>
                <LogOut size={16} />
                Sign out
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}

function SettingsHeader({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0071e3]/10 text-[#0071e3]">{icon}</span>
      <div>
        <h2 className="text-lg font-semibold text-[#1d1d1f] dark:text-neutral-100">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-[#6e6e73] dark:text-neutral-400">{description}</p>
      </div>
    </div>
  );
}

function SegmentButton({ active, icon, title, description, onClick }: { active: boolean; icon: React.ReactNode; title: string; description: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="rounded-2xl border border-black/8 bg-[#fbfbfd] p-4 text-left transition hover:bg-white aria-pressed:border-[#0071e3] aria-pressed:bg-[#0071e3]/8 dark:border-white/10 dark:bg-neutral-950 dark:hover:bg-neutral-900"
    >
      <span className="text-[#0071e3]">{icon}</span>
      <span className="mt-3 block text-sm font-semibold text-[#1d1d1f] dark:text-neutral-100">{title}</span>
      <span className="mt-1 block text-xs leading-5 text-[#6e6e73] dark:text-neutral-400">{description}</span>
    </button>
  );
}

function ToggleRow({ title, description, checked, onChange }: { title: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#fbfbfd] p-4 dark:bg-neutral-950">
      <div>
        <h3 className="text-sm font-semibold text-[#1d1d1f] dark:text-neutral-100">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-[#6e6e73] dark:text-neutral-400">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        aria-pressed={checked}
        className="relative h-7 w-12 shrink-0 rounded-full bg-neutral-300 transition aria-pressed:bg-[#0071e3] dark:bg-neutral-700"
      >
        <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform aria-pressed:translate-x-5" />
      </button>
    </div>
  );
}
