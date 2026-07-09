"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowRight, Lock, Mail } from "lucide-react";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import { getAuthErrorMessage } from "@/components/auth/AuthError";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";

export default function SignUpForm() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    setLoading(true);

    try {
      await signUp(email.trim(), password);
      showToast("Account created successfully.");
      router.push("/prompt-generator");
    } catch (error) {
      showToast(getAuthErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-100">Create account</h2>
        <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">Start saving prompts and building faster workflows.</p>
      </div>

      <GoogleAuthButton label="Sign up with Google" />

      <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-neutral-400">
        <span className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
        or
        <span className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4">
        <label className="grid gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Email
          <span className="relative">
            <Mail size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="min-h-12 w-full rounded-2xl border border-neutral-300 bg-white pl-10 pr-3 text-[16px] font-normal text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 sm:text-sm"
            />
          </span>
        </label>

        <label className="grid gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Password
          <span className="relative">
            <Lock size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Minimum 6 characters"
              className="min-h-12 w-full rounded-2xl border border-neutral-300 bg-white pl-10 pr-3 text-[16px] font-normal text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 sm:text-sm"
            />
          </span>
        </label>

        <label className="grid gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Confirm Password
          <span className="relative">
            <Lock size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Repeat your password"
              className="min-h-12 w-full rounded-2xl border border-neutral-300 bg-white pl-10 pr-3 text-[16px] font-normal text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 sm:text-sm"
            />
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-neutral-950 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          {loading ? "Creating account..." : "Create account"}
          <ArrowRight size={17} />
        </button>
      </form>
    </div>
  );
}
