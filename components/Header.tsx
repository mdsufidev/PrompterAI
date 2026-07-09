"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";
import AccessibilityControls from "@/components/AccessibilityControls";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Categories" },
  { href: "/saved", label: "Saved Prompts" },
  { href: "/how-it-works", label: "How It Works" }
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-charcoal/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-950 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-br from-blue-600 to-violet-600 text-white">
            <Sparkles size={19} />
          </span>
          PrompterAI
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
                pathname === link.href && "bg-slate-100 text-slate-950 dark:bg-white/10 dark:text-white"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <AccessibilityControls />
          <ThemeToggle />
          <Link href="/generator" className="rounded-lg bg-linear-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:scale-[1.01]">
            Generate Prompt
          </Link>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <AccessibilityControls />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white dark:border-white/10 dark:bg-white/5"
            aria-label="Open navigation"
          >
            {open ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-white/10 dark:bg-charcoal lg:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-white/10">
                {link.label}
              </Link>
            ))}
            <Link href="/generator" onClick={() => setOpen(false)} className="mt-2 rounded-lg bg-linear-to-r from-blue-600 to-violet-600 px-4 py-2 text-center text-sm font-semibold text-white">
              Generate Prompt
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
