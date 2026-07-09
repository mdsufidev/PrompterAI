"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Database, Loader2, Mail, Pencil, Plus, Search, ShieldCheck, Trash2, UserRound, Users, X } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { useToast } from "@/components/Toast";
import { Button, Card, PageShell, SectionHeader } from "@/components/ui/apple";
import { useAuth } from "@/context/AuthContext";
import { isAdminEmail } from "@/lib/admin";
import { deleteUser, insertUser, listPrompts, listUsers, updateUser } from "@/lib/database";
import type { AppUser, Prompt } from "@/types/database";

type UserRow = AppUser & {
  promptCount: number;
  publishedPromptCount: number;
  totalLikes: number;
};

type UserFormState = {
  firebaseUid: string;
  email: string;
  displayName: string;
  profileImg: string;
};

const emptyCreateForm: UserFormState = {
  firebaseUid: "",
  email: "",
  displayName: "",
  profileImg: ""
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || <UserRound size={16} />;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export default function AdminUsersPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [createForm, setCreateForm] = useState<UserFormState>(emptyCreateForm);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Omit<UserFormState, "firebaseUid">>({
    email: "",
    displayName: "",
    profileImg: ""
  });
  const [savingAction, setSavingAction] = useState<string | null>(null);

  const admin = isAdminEmail(user?.email);

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!mounted || authLoading || !admin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [userData, promptData] = await Promise.all([listUsers(), listPrompts()]);
      setUsers(userData.users);
      setPrompts(promptData.prompts);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Admin users could not be loaded.", "error");
    } finally {
      setLoading(false);
    }
  }, [admin, authLoading, mounted, showToast]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const rows = useMemo<UserRow[]>(() => {
    return users
      .map((appUser) => {
        const userPrompts = prompts.filter((prompt) => prompt.user.id === appUser.id);
        return {
          ...appUser,
          promptCount: userPrompts.length,
          publishedPromptCount: userPrompts.filter((prompt) => prompt.status === "published").length,
          totalLikes: userPrompts.reduce((sum, prompt) => sum + prompt.likesCount, 0)
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [prompts, users]);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return rows;

    return rows.filter((row) =>
      [row.displayName, row.email, row.firebaseUid].some((value) => value.toLowerCase().includes(normalizedQuery))
    );
  }, [query, rows]);

  const duplicateRows = useMemo(() => {
    const emailCounts = new Map<string, number>();
    const uidCounts = new Map<string, number>();

    rows.forEach((row) => {
      const email = normalizeEmail(row.email);
      const uid = row.firebaseUid.trim();
      emailCounts.set(email, (emailCounts.get(email) ?? 0) + 1);
      uidCounts.set(uid, (uidCounts.get(uid) ?? 0) + 1);
    });

    return rows.filter((row) => {
      return (emailCounts.get(normalizeEmail(row.email)) ?? 0) > 1 || (uidCounts.get(row.firebaseUid.trim()) ?? 0) > 1;
    });
  }, [rows]);

  const metrics = useMemo(
    () => ({
      users: rows.length,
      prompts: prompts.length,
      published: prompts.filter((prompt) => prompt.status === "published").length,
      likes: prompts.reduce((sum, prompt) => sum + prompt.likesCount, 0)
    }),
    [prompts, rows.length]
  );

  async function createUserRecord() {
    const email = normalizeEmail(createForm.email);
    const displayName = createForm.displayName.trim();
    const firebaseUid = createForm.firebaseUid.trim() || `manual-${crypto.randomUUID()}`;
    const profileImg = createForm.profileImg.trim();

    if (!email || !displayName) {
      showToast("Email and display name are required.", "info");
      return;
    }

    const duplicate = rows.find((row) => normalizeEmail(row.email) === email || row.firebaseUid.trim() === firebaseUid);
    if (duplicate) {
      showToast("A user with this email or Firebase UID already exists. Edit the existing row instead.", "error");
      return;
    }

    setSavingAction("create");
    try {
      await insertUser({
        firebaseUid,
        email,
        displayName,
        profileImg: profileImg || null
      });
      setCreateForm(emptyCreateForm);
      showToast("User record created.");
      await loadAdminData();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "User record could not be created.", "error");
    } finally {
      setSavingAction(null);
    }
  }

  function startEdit(row: UserRow) {
    setEditingUserId(row.id);
    setEditForm({
      email: row.email,
      displayName: row.displayName,
      profileImg: row.profileImg ?? ""
    });
  }

  async function saveEdit(row: UserRow) {
    const email = normalizeEmail(editForm.email);
    const displayName = editForm.displayName.trim();
    const profileImg = editForm.profileImg.trim();

    if (!email || !displayName) {
      showToast("Email and display name are required.", "info");
      return;
    }

    const duplicate = rows.find((candidate) => candidate.id !== row.id && normalizeEmail(candidate.email) === email);
    if (duplicate) {
      showToast("Another user already uses this email. Delete or merge the duplicate record first.", "error");
      return;
    }

    setSavingAction(`edit-${row.id}`);
    try {
      await updateUser({
        userId: row.id,
        email,
        displayName,
        profileImg: profileImg || null
      });
      setEditingUserId(null);
      showToast("User record updated.");
      await loadAdminData();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "User record could not be updated.", "error");
    } finally {
      setSavingAction(null);
    }
  }

  async function removeUserRecord(row: UserRow) {
    if (row.firebaseUid === user?.uid) {
      showToast("You cannot delete your own active admin user record.", "info");
      return;
    }

    const confirmed = window.confirm(`Delete ${row.displayName}? This removes the PrompterAI database user record only.`);
    if (!confirmed) return;

    setSavingAction(`delete-${row.id}`);
    try {
      await deleteUser(row.id);
      showToast("User record deleted.");
      await loadAdminData();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "User record could not be deleted. Remove related prompts/comments/likes first.", "error");
    } finally {
      setSavingAction(null);
    }
  }

  if (!mounted || authLoading) {
    return <AdminUsersSkeleton />;
  }

  if (!user) {
    return (
      <PageShell>
        <EmptyState title="Admin login required" description="Sign in with an admin account to manage PrompterAI users." />
      </PageShell>
    );
  }

  if (!admin) {
    return (
      <PageShell>
        <EmptyState title="Admin access only" description="Your account is not configured as a PrompterAI admin." />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader eyebrow="Admin" title="User Management" description="Review synced PrompterAI users, account activity, and prompt contribution metrics." />
        <Button type="button" variant="secondary" onClick={loadAdminData} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
          Refresh
        </Button>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={<Users size={18} />} label="Users" value={metrics.users.toString()} />
        <MetricCard icon={<Database size={18} />} label="Prompts" value={metrics.prompts.toString()} />
        <MetricCard icon={<ShieldCheck size={18} />} label="Published" value={metrics.published.toString()} />
        <MetricCard icon={<Mail size={18} />} label="Likes" value={metrics.likes.toString()} />
      </div>

      {duplicateRows.length > 0 ? (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Duplicate user records detected</p>
              <p className="mt-1 text-sm leading-6">
                {duplicateRows.length} row{duplicateRows.length === 1 ? "" : "s"} share an email or Firebase UID. Keep the row with real prompts/activity, then delete the duplicate before deploying the unique database constraint.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <Card className="mb-5 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#1d1d1f] dark:text-neutral-100">Create user record</h2>
            <p className="mt-1 text-sm text-[#6e6e73] dark:text-neutral-400">Creates a PrompterAI database user. It does not create a Firebase Auth login.</p>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-4">
          <AdminInput label="Email" value={createForm.email} onChange={(value) => setCreateForm((current) => ({ ...current, email: value }))} placeholder="user@example.com" />
          <AdminInput label="Display name" value={createForm.displayName} onChange={(value) => setCreateForm((current) => ({ ...current, displayName: value }))} placeholder="PrompterAI User" />
          <AdminInput label="Firebase UID" value={createForm.firebaseUid} onChange={(value) => setCreateForm((current) => ({ ...current, firebaseUid: value }))} placeholder="Auto-generate if empty" />
          <AdminInput label="Profile image" value={createForm.profileImg} onChange={(value) => setCreateForm((current) => ({ ...current, profileImg: value }))} placeholder="https://..." />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" onClick={createUserRecord} disabled={savingAction === "create"}>
            {savingAction === "create" ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            Create user
          </Button>
          <Button type="button" variant="secondary" onClick={() => setCreateForm(emptyCreateForm)} disabled={savingAction === "create"}>
            <X size={16} />
            Clear
          </Button>
        </div>
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#1d1d1f] dark:text-neutral-100">Synced users</h2>
            <p className="mt-1 text-sm text-[#6e6e73] dark:text-neutral-400">{filteredRows.length} result{filteredRows.length === 1 ? "" : "s"}</p>
          </div>
          <label className="relative block w-full lg:max-w-sm">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#86868b]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, Firebase UID"
              className="min-h-11 w-full rounded-full border border-black/8 bg-[#fbfbfd] pl-10 pr-4 text-sm text-[#1d1d1f] outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </label>
        </div>

        {loading ? (
          <div className="flex min-h-52 items-center justify-center">
            <Loader2 className="animate-spin text-[#0071e3]" size={28} />
          </div>
        ) : filteredRows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-separate border-spacing-y-2 text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-[#86868b]">
                <tr>
                  <th className="px-3 py-2 font-semibold">User</th>
                  <th className="px-3 py-2 font-semibold">Email</th>
                  <th className="px-3 py-2 font-semibold">Joined</th>
                  <th className="px-3 py-2 font-semibold">Prompts</th>
                  <th className="px-3 py-2 font-semibold">Published</th>
                  <th className="px-3 py-2 font-semibold">Likes</th>
                  <th className="px-3 py-2 font-semibold">Welcome mail</th>
                  <th className="px-3 py-2 font-semibold">Firebase UID</th>
                  <th className="px-3 py-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => {
                  const editing = editingUserId === row.id;
                  const rowSaving = savingAction?.endsWith(row.id);
                  const isDuplicate = duplicateRows.some((duplicateRow) => duplicateRow.id === row.id);

                  return (
                  <tr key={row.id} className={isDuplicate ? "bg-amber-50 text-[#1d1d1f] dark:bg-amber-500/10 dark:text-neutral-100" : "bg-[#fbfbfd] text-[#1d1d1f] dark:bg-neutral-950 dark:text-neutral-100"}>
                    <td className="rounded-l-2xl px-3 py-3">
                      <div className="flex items-center gap-3">
                        {row.profileImg ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={row.profileImg} alt={`${row.displayName} profile`} className="h-10 w-10 rounded-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0071e3]/10 text-sm font-semibold text-[#0071e3]">
                            {getInitial(row.displayName)}
                          </span>
                        )}
                        {editing ? (
                          <input
                            value={editForm.displayName}
                            onChange={(event) => setEditForm((current) => ({ ...current, displayName: event.target.value }))}
                            className="min-h-10 w-44 rounded-xl border border-black/8 bg-white px-3 text-sm outline-none focus:border-[#0071e3] dark:border-white/10 dark:bg-neutral-900"
                          />
                        ) : (
                          <span className="flex flex-wrap items-center gap-2 font-semibold">
                            {row.displayName}
                            {isDuplicate ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-400/20 dark:text-amber-100">Duplicate</span> : null}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[#6e6e73] dark:text-neutral-400">
                      {editing ? (
                        <input
                          value={editForm.email}
                          onChange={(event) => setEditForm((current) => ({ ...current, email: event.target.value }))}
                          className="min-h-10 w-56 rounded-xl border border-black/8 bg-white px-3 text-sm text-[#1d1d1f] outline-none focus:border-[#0071e3] dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100"
                        />
                      ) : row.email}
                    </td>
                    <td className="px-3 py-3 text-[#6e6e73] dark:text-neutral-400">{formatDate(row.createdAt)}</td>
                    <td className="px-3 py-3 font-semibold">{row.promptCount}</td>
                    <td className="px-3 py-3 font-semibold">{row.publishedPromptCount}</td>
                    <td className="px-3 py-3 font-semibold">{row.totalLikes}</td>
                    <td className="px-3 py-3">
                      <span className={row.welcomeEmailSent ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700" : "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700"}>
                        {row.welcomeEmailSent ? "Sent" : "Pending"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <code className="rounded-lg bg-white px-2 py-1 text-xs text-[#6e6e73] dark:bg-neutral-900 dark:text-neutral-400">{row.firebaseUid}</code>
                    </td>
                    <td className="rounded-r-2xl px-3 py-3">
                      {editing ? (
                        <div className="flex flex-wrap gap-2">
                          <Button type="button" onClick={() => saveEdit(row)} disabled={rowSaving} className="min-h-9 px-3">
                            {rowSaving ? <Loader2 size={15} className="animate-spin" /> : <Pencil size={15} />}
                            Save
                          </Button>
                          <Button type="button" variant="secondary" onClick={() => setEditingUserId(null)} disabled={rowSaving} className="min-h-9 px-3">
                            <X size={15} />
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <Button type="button" variant="secondary" onClick={() => startEdit(row)} className="min-h-9 px-3">
                            <Pencil size={15} />
                            Edit
                          </Button>
                          <Button type="button" variant="danger" onClick={() => removeUserRecord(row)} disabled={rowSaving} className="min-h-9 px-3">
                            {rowSaving ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                            Delete
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No users found" description="Try a different search term or refresh the admin dashboard." />
        )}
      </Card>
    </PageShell>
  );
}

function MetricCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0071e3]/10 text-[#0071e3]">{icon}</span>
        <span className="text-2xl font-semibold text-[#1d1d1f] dark:text-neutral-100">{value}</span>
      </div>
      <p className="mt-3 text-sm font-semibold text-[#6e6e73] dark:text-neutral-400">{label}</p>
    </Card>
  );
}

function AdminInput({
  label,
  value,
  onChange,
  placeholder
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-[#1d1d1f] dark:text-neutral-100">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-11 rounded-2xl border border-black/8 bg-[#fbfbfd] px-4 text-sm font-normal text-[#1d1d1f] outline-none transition placeholder:text-[#86868b] focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100"
      />
    </label>
  );
}

function AdminUsersSkeleton() {
  return (
    <PageShell>
      <div className="mb-8 grid gap-3">
        <div className="h-4 w-24 rounded-full bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-9 w-72 max-w-full rounded-full bg-neutral-200 dark:bg-neutral-800" />
        <div className="h-5 w-[32rem] max-w-full rounded-full bg-neutral-200 dark:bg-neutral-800" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="h-28 animate-pulse bg-neutral-100 dark:bg-neutral-900" />
        ))}
      </div>
    </PageShell>
  );
}
