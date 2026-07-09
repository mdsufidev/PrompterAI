"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Database, Loader2, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ProfileCard from "@/components/profile/ProfileCard";
import { useToast } from "@/components/Toast";
import { Button, Card, PageShell, SectionHeader } from "@/components/ui/apple";
import { useAuth } from "@/context/AuthContext";
import { getUserByFirebaseUid, listPrompts, syncAuthenticatedUser } from "@/lib/database";
import type { AppUser, Prompt } from "@/types/database";

function getDisplayName(displayName: string | null, email: string | null) {
  if (displayName?.trim()) return displayName.trim();
  return email?.split("@")[0] || "PrompterAI User";
}

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    if (!user) {
      setAppUser(null);
      setPrompts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      await syncAuthenticatedUser(user);
      const [userData, promptData] = await Promise.all([getUserByFirebaseUid(user.uid), listPrompts()]);
      setAppUser(userData.users[0] ?? null);
      setPrompts(promptData.prompts.filter((prompt) => prompt.user.firebaseUid === user.uid));
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Profile could not be loaded.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast, user]);

  useEffect(() => {
    if (!authLoading) void loadProfile();
  }, [authLoading, loadProfile]);

  const displayName = getDisplayName(user?.displayName ?? null, user?.email ?? null);
  const totalLikes = useMemo(() => prompts.reduce((sum, prompt) => sum + prompt.likesCount, 0), [prompts]);
  const latestPrompt = prompts[0];

  if (!authLoading && !user) {
    return (
      <PageShell>
        <EmptyState title="Log in to view your profile" description="Your profile connects Firebase Auth with your PrompterAI database account." />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader eyebrow="Account" title="Your Profile" description="Review your account identity, database sync status, and prompt activity." />
        <Button type="button" variant="secondary" onClick={loadProfile} disabled={loading || authLoading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          Refresh
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.38fr_0.62fr]">
        <ProfileCard
          userEmail={user?.email ?? "Not available"}
          fallbackName={displayName}
          appUser={appUser}
          onSave={(profile) => {
            if (!appUser) return;
            setAppUser({
              ...appUser,
              displayName: profile.displayName,
              profileImg: profile.profileImg || null
            });
            showToast("Profile changes saved in this view.");
          }}
        />

        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <MetricCard label="Prompts" value={prompts.length.toString()} icon={<Sparkles size={18} />} />
            <MetricCard label="Total likes" value={totalLikes.toString()} icon={<ShieldCheck size={18} />} />
            <MetricCard label="Sync" value={appUser ? "Active" : "Pending"} icon={<Database size={18} />} />
          </div>

          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#1d1d1f] dark:text-neutral-100">Recent activity</h2>
                <p className="mt-1 text-sm text-[#6e6e73] dark:text-neutral-400">Your latest database prompt appears here.</p>
              </div>
              <Link href="/prompts" className="text-sm font-semibold text-[#0071e3] hover:underline">
                View prompts
              </Link>
            </div>
            {loading ? (
              <div className="mt-6 flex min-h-36 items-center justify-center">
                <Loader2 className="animate-spin text-[#0071e3]" size={24} />
              </div>
            ) : latestPrompt ? (
              <div className="mt-5 rounded-2xl border border-black/6 bg-[#fbfbfd] p-4 dark:border-white/10 dark:bg-neutral-950">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0071e3]">{latestPrompt.category.categoryName}</p>
                <h3 className="mt-1 font-semibold text-[#1d1d1f] dark:text-neutral-100">{latestPrompt.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#6e6e73] dark:text-neutral-400">{latestPrompt.systemPrompt}</p>
              </div>
            ) : (
              <p className="mt-5 rounded-2xl bg-[#fbfbfd] p-4 text-sm text-[#6e6e73] dark:bg-neutral-950 dark:text-neutral-400">No database prompts yet.</p>
            )}
          </Card>
        </div>
      </div>
    </PageShell>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#6e6e73] dark:text-neutral-400">{label}</p>
        <span className="text-[#0071e3]">{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-semibold text-[#1d1d1f] dark:text-neutral-100">{value}</p>
    </Card>
  );
}
