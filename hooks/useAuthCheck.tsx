"use client";

import { useState } from "react";
import LoginRequiredModal from "@/components/auth/LoginRequiredModal";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";

type AuthPromptOptions = {
  title?: string;
  description?: string;
};

export function useAuthCheck(defaultOptions?: AuthPromptOptions) {
  const { user, loading, signInWithGoogle } = useAuth();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<AuthPromptOptions>(defaultOptions ?? {});

  function requireAuth(nextOptions?: AuthPromptOptions) {
    if (loading) {
      showToast("Checking your session. Please try again.", "info");
      return false;
    }

    if (user) return true;

    setOptions(nextOptions ?? defaultOptions ?? {});
    setOpen(true);
    return false;
  }

  async function handleGoogleSignIn() {
    try {
      await signInWithGoogle();
      setOpen(false);
      showToast("Signed in successfully.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Google sign-in failed.", "error");
    }
  }

  const loginModal = (
    <LoginRequiredModal
      open={open}
      title={options.title}
      description={options.description}
      onClose={() => setOpen(false)}
      onGoogleSignIn={handleGoogleSignIn}
    />
  );

  return { user, loading, requireAuth, loginModal, openLoginModal: () => setOpen(true), closeLoginModal: () => setOpen(false) };
}
