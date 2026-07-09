"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/Toast";
import { getAuthErrorMessage } from "@/components/auth/AuthError";

export default function GoogleAuthButton({ label = "Sign in with Google" }: { label?: string }) {
  const router = useRouter();
  const { signInWithGoogle } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignIn() {
    setLoading(true);
    try {
      await signInWithGoogle();
      showToast("Signed in successfully.");
      router.push("/prompt-generator");
    } catch (error) {
      showToast(getAuthErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={loading}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:hover:bg-neutral-800"
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-neutral-200 bg-white text-xs font-bold text-neutral-900">
        G
      </span>
      {loading ? "Connecting..." : label}
    </button>
  );
}
