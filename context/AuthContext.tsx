"use client";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User
} from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { syncAuthenticatedUserAction } from "@/app/actions/user";
import { auth, googleProvider } from "@/lib/firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function requireAuth() {
  if (!auth) {
    throw new Error("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* values to .env.local and restart the dev server.");
  }

  return auth;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function syncUserProfile(currentUser: User) {
    const result = await syncAuthenticatedUserAction({
      firebaseUid: currentUser.uid,
      email: currentUser.email ?? "",
      displayName: currentUser.displayName,
      profileImg: currentUser.photoURL
    });

    if (!result.ok) {
      console.warn("Firebase Auth user sync skipped:", result.error);
      return false;
    }

    return true;
  }

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (currentUser) {
        void syncUserProfile(currentUser).catch((error) => {
          console.error("Firebase Auth user background sync failed:", error);
        });
      }
    });

    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (email, password) => {
        const credential = await signInWithEmailAndPassword(requireAuth(), email, password);
        await syncUserProfile(credential.user);
      },
      signUp: async (email, password) => {
        const credential = await createUserWithEmailAndPassword(requireAuth(), email, password);
        await syncUserProfile(credential.user);
      },
      logout: async () => {
        await signOut(requireAuth());
      },
      resetPassword: async (email) => {
        await sendPasswordResetEmail(requireAuth(), email);
      },
      signInWithGoogle: async () => {
        const credential = await signInWithPopup(requireAuth(), googleProvider);
        await syncUserProfile(credential.user);
      }
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
