"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { getAuthErrorMessage } from "@/components/auth/AuthError";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";

export default function PasswordResetForm() {
  const { resetPassword } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      await resetPassword(email.trim());
      showToast("Password reset email sent. Please check your inbox.");
      setEmail("");
    } catch (error) {
      showToast(getAuthErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-100">Reset password</h2>
        <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">Enter your email and Firebase will send a secure reset link.</p>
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

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-neutral-950 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          {loading ? "Sending..." : "Send reset link"}
          <Send size={17} />
        </button>
      </form>

      <Link href="/login" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white">
        <ArrowLeft size={16} />
        Back to login
      </Link>
    </div>
  );
}
