"use client";

import Link from "next/link";
import { LogIn, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/apple";

type LoginRequiredModalProps = {
  open: boolean;
  title?: string;
  description?: string;
  onClose: () => void;
  onGoogleSignIn?: () => void;
};

export default function LoginRequiredModal({
  open,
  title = "Sign in to continue",
  description = "Create a free account or sign in to use this feature.",
  onClose,
  onGoogleSignIn
}: LoginRequiredModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 px-4 py-6 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="login-required-title">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-white p-6 text-[#1d1d1f] shadow-[0_24px_80px_rgba(0,0,0,0.22)] dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-neutral-700 transition hover:bg-black/10 active:scale-95 dark:bg-white/10 dark:text-neutral-200 dark:hover:bg-white/15"
          aria-label="Close login prompt"
        >
          <X size={17} />
        </button>

        <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#0071e3]/10 text-[#0071e3]">
          <Sparkles size={24} />
        </div>

        <h2 id="login-required-title" className="mt-5 text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#6e6e73] dark:text-neutral-400">{description}</p>

        <div className="mt-6 grid gap-3">
          {onGoogleSignIn ? (
            <Button type="button" onClick={onGoogleSignIn} className="w-full">
              <LogIn size={16} />
              Continue with Google
            </Button>
          ) : null}
          <Link
            href="/login"
            onClick={onClose}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-black/8 bg-[#fbfbfd] px-4 text-sm font-semibold text-[#1d1d1f] transition hover:bg-white active:scale-[0.98] dark:border-white/10 dark:bg-white/10 dark:text-neutral-100 dark:hover:bg-white/15"
          >
            Go to login
          </Link>
        </div>
      </div>
    </div>
  );
}
