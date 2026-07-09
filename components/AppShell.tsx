"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, LogOut, Menu, Settings, ShieldCheck, Sparkles, UserRound, X } from "lucide-react";
import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";
import { useAuthCheck } from "@/hooks/useAuthCheck";
import { isAdminEmail } from "@/lib/admin";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Categories" },
  { href: "/public-prompts", label: "Public Prompts" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/templates", label: "Templates" },
  { href: "/about", label: "About" }
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const { user, loading, logout } = useAuth();
  const { requireAuth, loginModal } = useAuthCheck({
    title: "Sign in to generate prompts",
    description: "Prompt generation is available after login so your prompts stay connected to your account."
  });
  const { showToast } = useToast();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const isAdmin = isAdminEmail(user?.email);
  const userName = user ? getUserName(user.displayName, user.email) : "";
  const userInitial = userName.charAt(0).toUpperCase();

  async function handleLogout() {
    await logout();
    setOpen(false);
    setProfileOpen(false);
    showToast("Logged out successfully.");
  }

  function hardRefresh() {
    setOpen(false);
    if (window.location.pathname === "/") {
      window.location.reload();
      return;
    }

    window.location.assign("/");
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setProfileOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#ffffff] transition-colors duration-300 dark:bg-neutral-950 dark:text-neutral-100">
      {loginModal}
      {/* HEADER: Fixed borders & opacity for Tailwind v4 standard */}
      <header className="sticky top-0 z-50 border-b border-black/6 bg-white/75 shadow-[0_1px_0_rgba(255,255,255,0.7)_inset] backdrop-blur-2xl transition-colors duration-300 dark:border-white/10 dark:bg-neutral-950/75 dark:shadow-none">
        <div className="mx-auto flex h-17 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={hardRefresh}
            className="logo-mark group flex items-center rounded-2xl outline-none transition-all duration-150 hover:-translate-y-0.5 hover:brightness-105 focus-visible:ring-4 focus-visible:ring-[#0071e3]/20 active:translate-y-0.5 active:scale-[0.96] active:brightness-95"
            aria-label="Hard refresh PrompterAI"
          >
            <span className="logo-mark__frame transition-all duration-150 group-active:shadow-inner group-active:ring-2 group-active:ring-[#0071e3]/20">
              <BrandLogo />
            </span>
          </button>

          {/* NAV CENTER: Fixed text visibility for active and hover states in Dark Mode */}
          <nav className="hidden items-center rounded-full border border-neutral-200 bg-white/70 p-1 shadow-sm transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-900/70 lg:flex" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
                  isActive(link.href)
                    ? "bg-neutral-900 text-white shadow-sm dark:bg-white dark:text-neutral-950"
                    : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* DESKTOP BUTTON */}
          <div className="hidden items-center gap-3 lg:flex">
            <ThemeToggle />
            <Link 
              href="/prompt-generator" 
              onClick={(event) => {
                if (!requireAuth()) {
                  event.preventDefault();
                }
              }}
              className="group inline-flex h-11 items-center gap-2 rounded-full border border-neutral-900/10 bg-neutral-900 px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-950 hover:shadow-lg active:translate-y-0 active:bg-black dark:border-white/10 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 dark:active:bg-neutral-300"
            >
              Generate Prompt <ArrowRight size={16} className="text-white transition-transform duration-200 group-hover:translate-x-1 dark:text-neutral-950" />
            </Link>
            {!mounted || loading ? (
              <DesktopAuthSkeleton />
            ) : user ? (
              <ProfileDropdown
                ref={profileMenuRef}
                open={profileOpen}
                onToggle={() => setProfileOpen((value) => !value)}
                onClose={() => setProfileOpen(false)}
                onLogout={handleLogout}
                userName={userName}
                userEmail={user.email}
                photoUrl={user.photoURL}
                initial={userInitial}
                isAdmin={isAdmin}
              />
            ) : (
              <Link
                href="/login"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-sm font-semibold text-neutral-900 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-50 hover:shadow-md active:translate-y-0 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
              >
                Login
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/8 bg-white text-[#1d1d1f] shadow-sm transition hover:bg-[#f5f5f7] dark:border-white/10 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
              aria-label="Open navigation"
              aria-expanded={open}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* MOBILE DRAWER */}
        {open ? (
          <div className="border-t border-black/6 bg-white/95 px-4 py-4 shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur-2xl dark:border-white/10 dark:bg-neutral-950/95 dark:shadow-none lg:hidden">
            <nav className="mx-auto grid max-w-7xl gap-1" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200",
                    isActive(link.href)
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                      : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {!mounted || loading ? (
                <MobileAuthSkeleton />
              ) : user ? (
                <div className="mt-2 grid gap-3 rounded-2xl border border-neutral-200 bg-white/80 p-3 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-black/70">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={userName} photoUrl={user.photoURL} initial={userInitial} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-950 dark:text-white">{userName}</p>
                      <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">@{getUserHandle(userName, user.email)}</p>
                    </div>
                  </div>
                  <div className="border-t border-neutral-200 pt-2 dark:border-white/10">
                    <MobileProfileItem icon={<UserRound size={16} />} label="Your Profile" href="/profile" onClick={() => setOpen(false)} />
                    <MobileProfileItem icon={<Sparkles size={16} />} label="Your Prompts" href="/prompts" onClick={() => setOpen(false)} />
                    {isAdmin ? <MobileProfileItem icon={<ShieldCheck size={16} />} label="Admin Users" href="/admin/users" onClick={() => setOpen(false)} /> : null}
                    <MobileProfileItem icon={<Settings size={16} />} label="Settings" href="/settings" onClick={() => setOpen(false)} />
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-700 transition-all duration-200 hover:scale-[1.01] hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-200 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-900 shadow-sm transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800"
                >
                  Login
                </Link>
              )}
              
              <Link
                href="/prompt-generator"
                onClick={(event) => {
                  if (!requireAuth()) {
                    event.preventDefault();
                    return;
                  }

                  setOpen(false);
                }}
                className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full border border-neutral-900/10 bg-neutral-900 px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-950 hover:shadow-lg active:translate-y-0 active:bg-black dark:border-white/10 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 dark:active:bg-neutral-300"
              >
                Generate Prompt <ArrowRight size={16} className="text-white transition-transform duration-200 group-hover:translate-x-1 dark:text-neutral-950" />
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      <main>{children}</main>

      <footer className="border-t border-black/6 bg-white/80 backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-neutral-950/90">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-[#6e6e73] dark:text-neutral-400 sm:px-6 lg:grid-cols-[1fr_auto_auto] lg:px-8">
          <div className="max-w-sm">
            <Link href="/" className="logo-mark group flex w-fit items-center" aria-label="PrompterAI home">
              <span className="logo-mark__frame">
                <BrandLogo />
              </span>
            </Link>
            <p className="mt-3 leading-6">Create clean, ready-to-use prompts for ChatGPT, Gemini, Groq, Claude, and more.</p>
            <p className="mt-3 text-xs">Copyright {mounted ? new Date().getFullYear() : 2026} PrompterAI. All rights reserved.</p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#1d1d1f] dark:text-neutral-100">Product</h2>
            <div className="mt-3 grid gap-2">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className="transition hover:text-[#0071e3]">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#1d1d1f] dark:text-neutral-100">Support</h2>
            <div className="mt-3 grid gap-2">
              <Link href="/faq" className="transition hover:text-[#0071e3]">FAQ</Link>
              <Link href="/contact" className="transition hover:text-[#0071e3]">Contact</Link>
              <Link href="/privacy" className="transition hover:text-[#0071e3]">Privacy Policy</Link>
              <Link href="/terms" className="transition hover:text-[#0071e3]">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function BrandLogo() {
  return (
    <Image
      src="/prompterai-logo.png"
      alt="PrompterAI"
      width={850}
      height={300}
      priority
      className="h-10 w-auto max-w-46 object-contain sm:h-11 sm:max-w-52"
    />
  );
}

function getUserName(displayName: string | null, email: string | null) {
  if (displayName?.trim()) return displayName.trim();
  if (!email) return "Account";

  return email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getUserHandle(name: string, email: string | null) {
  const source = email?.split("@")[0] || name;

  return source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 24) || "prompteraiuser";
}

function DesktopAuthSkeleton() {
  return (
    <div className="inline-flex h-11 w-28 items-center gap-2 rounded-full border border-neutral-200 bg-white/70 px-3 shadow-sm dark:border-white/10 dark:bg-white/5" aria-hidden="true">
      <span className="h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-800" />
      <span className="h-3 flex-1 rounded-full bg-neutral-200 dark:bg-neutral-800" />
    </div>
  );
}

function MobileAuthSkeleton() {
  return (
    <div className="mt-2 grid gap-3 rounded-2xl border border-neutral-200 bg-white/80 p-3 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-black/70" aria-hidden="true">
      <div className="flex items-center gap-3">
        <span className="h-11 w-11 rounded-full bg-neutral-200 dark:bg-neutral-800" />
        <div className="grid flex-1 gap-2">
          <span className="h-3 w-28 rounded-full bg-neutral-200 dark:bg-neutral-800" />
          <span className="h-3 w-20 rounded-full bg-neutral-200 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  );
}

const ProfileDropdown = forwardRef<
  HTMLDivElement,
  {
    open: boolean;
    onToggle: () => void;
    onClose: () => void;
    onLogout: () => void;
    userName: string;
    userEmail: string | null;
    photoUrl: string | null;
    initial: string;
    isAdmin: boolean;
  }
>(function ProfileDropdown({ open, onToggle, onClose, onLogout, userName, userEmail, photoUrl, initial, isAdmin }, ref) {
  const userHandle = getUserHandle(userName, userEmail);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex h-11 items-center gap-2 rounded-full border border-neutral-200/80 bg-white/60 py-1 pl-1 pr-3 text-sm font-medium text-neutral-800 shadow-sm backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-neutral-50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] active:translate-y-0 dark:border-white/10 dark:bg-white/5 dark:text-neutral-100 dark:hover:border-white/15 dark:hover:bg-white/10"
        aria-label="Open profile menu"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <UserAvatar name={userName} photoUrl={photoUrl} initial={initial} />
        <span>Account</span>
        <ChevronDown size={15} className={cn("text-neutral-500 transition-transform duration-200 dark:text-neutral-400", open ? "rotate-180" : "")} />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-13 z-50 w-72 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/80 py-2 text-sm shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-black/70"
        >
          <div className="flex items-center gap-3 border-b border-neutral-200 px-4 pb-3 pt-2 dark:border-white/10">
            <UserAvatar name={userName} photoUrl={photoUrl} initial={initial} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-medium text-neutral-950 dark:text-white">{userName}</p>
              <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">@{userHandle}</p>
            </div>
          </div>

          <div className="py-2">
            <DropdownItem icon={<UserRound size={16} />} label="Your Profile" href="/profile" onClick={onClose} />
            <DropdownItem icon={<Sparkles size={16} />} label="Your Prompts" href="/prompts" onClick={onClose} />
            {isAdmin ? <DropdownItem icon={<ShieldCheck size={16} />} label="Admin Users" href="/admin/users" onClick={onClose} /> : null}
            <DropdownItem icon={<Settings size={16} />} label="Settings" href="/settings" onClick={onClose} />
          </div>

          <div className="border-t border-neutral-200 pt-2 dark:border-white/10">
            <button
              type="button"
              onClick={onLogout}
              className="mx-2 flex w-[calc(100%-1rem)] items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all duration-200 hover:scale-[1.01] hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-200 dark:hover:bg-white/10 dark:hover:text-white"
              role="menuitem"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
});

function DropdownItem({
  icon,
  label,
  href,
  onClick
}: {
  icon: ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
}) {
  const className = "mx-2 flex w-[calc(100%-1rem)] items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all duration-200 hover:scale-[1.01] hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-200 dark:hover:bg-white/10 dark:hover:text-white";

  if (href) {
    return (
      <Link href={href} onClick={onClick} className={className} role="menuitem">
        {icon}
        {label}
      </Link>
    );
  }

  return (
    <button type="button" className={className} role="menuitem">
      {icon}
      {label}
    </button>
  );
}

function MobileProfileItem({
  icon,
  label,
  href,
  onClick
}: {
  icon: ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
}) {
  const className = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-700 transition-all duration-200 hover:scale-[1.01] hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-200 dark:hover:bg-white/10 dark:hover:text-white";

  if (href) {
    return (
      <Link href={href} onClick={onClick} className={className}>
        {icon}
        {label}
      </Link>
    );
  }

  return (
    <button type="button" className={className}>
      {icon}
      {label}
    </button>
  );
}

function UserAvatar({
  name,
  photoUrl,
  initial,
  size = "sm"
}: {
  name: string;
  photoUrl: string | null;
  initial: string;
  size?: "sm" | "lg";
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const sizeClass = size === "lg" ? "h-11 w-11 text-sm" : "h-8 w-8 text-xs";

  if (photoUrl && !imageFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt={`${name} profile photo`}
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className={cn("shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm dark:ring-neutral-800", sizeClass)}
      />
    );
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-linear-to-tr from-indigo-500 to-purple-600 font-medium text-white shadow-sm ring-2 ring-white dark:ring-neutral-800", sizeClass)}>
      {initial || <UserRound size={size === "lg" ? 18 : 15} />}
    </span>
  );
}
