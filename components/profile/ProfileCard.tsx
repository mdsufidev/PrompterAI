"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/apple";
import { formatDate } from "@/lib/utils";
import type { AppUser } from "@/types/database";

type EditableProfile = {
  displayName: string;
  profileImg: string;
};

type ProfileCardProps = {
  userEmail: string;
  fallbackName: string;
  appUser: AppUser | null;
  onSave?: (profile: EditableProfile) => void | Promise<void>;
};

export default function ProfileCard({ userEmail, fallbackName, appUser, onSave }: ProfileCardProps) {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(appUser?.displayName || fallbackName);
  const [profileImg, setProfileImg] = useState(appUser?.profileImg || "");
  const [saving, setSaving] = useState(false);

  const visibleName = displayName.trim() || fallbackName;
  const visibleImage = profileImg.trim();

  useEffect(() => {
    if (editing) return;
    setDisplayName(appUser?.displayName || fallbackName);
    setProfileImg(appUser?.profileImg || "");
  }, [appUser?.displayName, appUser?.profileImg, editing, fallbackName]);

  function cancelEdit() {
    setDisplayName(appUser?.displayName || fallbackName);
    setProfileImg(appUser?.profileImg || "");
    setEditing(false);
  }

  async function saveEdit() {
    setSaving(true);
    try {
      await onSave?.({ displayName: visibleName, profileImg: visibleImage });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-black/6 bg-white/85 p-6 shadow-sm backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-neutral-900/85">
      <div className="flex items-center gap-4">
        {visibleImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={visibleImage} alt={`${visibleName} profile`} className="h-18 w-18 rounded-full object-cover ring-4 ring-white shadow-sm dark:ring-neutral-800" referrerPolicy="no-referrer" />
        ) : (
          <span className="inline-flex h-18 w-18 items-center justify-center rounded-full bg-neutral-900 text-xl font-semibold text-white dark:bg-white dark:text-neutral-950">
            {visibleName.charAt(0).toUpperCase() || <UserRound size={24} />}
          </span>
        )}

        <div className="min-w-0 flex-1">
          {editing ? (
            <label className="grid gap-2 text-sm font-semibold text-[#1d1d1f] dark:text-neutral-100">
              Name
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className="min-h-11 w-full rounded-2xl border border-black/8 bg-[#fbfbfd] px-3 text-[16px] font-normal text-[#1d1d1f] outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100 sm:text-sm"
              />
            </label>
          ) : (
            <>
              <h2 className="truncate text-2xl font-semibold text-[#1d1d1f] dark:text-neutral-100">{visibleName}</h2>
              <p className="mt-1 truncate text-sm text-[#6e6e73] dark:text-neutral-400">{userEmail}</p>
            </>
          )}
        </div>
      </div>

      {editing ? (
        <label className="mt-5 grid gap-2 text-sm font-semibold text-[#1d1d1f] dark:text-neutral-100">
          Profile Image URL
          <input
            value={profileImg}
            onChange={(event) => setProfileImg(event.target.value)}
            placeholder="https://example.com/profile.jpg"
            className="min-h-11 w-full rounded-2xl border border-black/8 bg-[#fbfbfd] px-3 text-[16px] font-normal text-[#1d1d1f] outline-none transition placeholder:text-[#86868b] focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 sm:text-sm"
          />
        </label>
      ) : null}

      <div className="mt-6 grid gap-3">
        <ProfileRow icon={<Mail size={17} />} label="Email" value={userEmail} />
        <ProfileRow icon={<CalendarDays size={17} />} label="Joined" value={appUser?.createdAt ? formatDate(appUser.createdAt) : "Not synced yet"} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {editing ? (
          <>
            <Button type="button" onClick={saveEdit} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
            <Button type="button" variant="secondary" onClick={cancelEdit} disabled={saving}>Cancel</Button>
          </>
        ) : (
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>Account settings</Button>
        )}
      </div>
    </div>
  );
}

function ProfileRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-[#fbfbfd] p-3 dark:bg-neutral-950">
      <span className="text-[#0071e3]">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#86868b]">{label}</p>
        <p className="truncate text-sm font-semibold text-[#1d1d1f] dark:text-neutral-100">{value}</p>
      </div>
    </div>
  );
}
