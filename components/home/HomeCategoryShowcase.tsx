"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Icon from "@/components/Icon";
import { categories } from "@/lib/categories";
import { storage } from "@/lib/storage";
import { cn } from "@/lib/utils";
import type { PromptCategoryId } from "@/types/prompt";

type CategoryStyle = {
  accent: string;
  soft: string;
  text: string;
  border: string;
  prompt: string;
  chips: string[];
};

const categoryStyles: Record<PromptCategoryId, CategoryStyle> = {
  coding: {
    accent: "bg-slate-900 dark:bg-white dark:text-slate-950",
    soft: "bg-blue-50 dark:bg-blue-400/10",
    text: "text-blue-700 dark:text-blue-200",
    border: "border-blue-200 dark:border-blue-400/30",
    prompt: "Build a production-ready React dashboard with authentication, charts, dark mode, validation, and clean folder structure.",
    chips: ["Stack", "Architecture", "Testing"]
  },
  design: {
    accent: "bg-cyan-600",
    soft: "bg-cyan-50 dark:bg-cyan-400/10",
    text: "text-cyan-700 dark:text-cyan-200",
    border: "border-cyan-200 dark:border-cyan-400/30",
    prompt: "Design a premium SaaS dashboard with clear navigation, responsive layouts, component states, and accessible interactions.",
    chips: ["UX flow", "States", "Responsive"]
  },
  image: {
    accent: "bg-rose-600",
    soft: "bg-rose-50 dark:bg-rose-400/10",
    text: "text-rose-700 dark:text-rose-200",
    border: "border-rose-200 dark:border-rose-400/30",
    prompt: "Create a cinematic product hero image with precise composition, lighting, camera angle, visual style, and negative prompt.",
    chips: ["Lighting", "Camera", "Mood"]
  },
  video: {
    accent: "bg-violet-600",
    soft: "bg-violet-50 dark:bg-violet-400/10",
    text: "text-violet-700 dark:text-violet-200",
    border: "border-violet-200 dark:border-violet-400/30",
    prompt: "Create a 20-second launch video storyboard with scene timing, camera motion, transitions, sound notes, and final shot.",
    chips: ["Shots", "Pacing", "Motion"]
  },
  content: {
    accent: "bg-slate-700",
    soft: "bg-slate-100 dark:bg-white/10",
    text: "text-slate-800 dark:text-slate-100",
    border: "border-slate-300 dark:border-white/15",
    prompt: "Write a useful long-form article with a strong angle, clear outline, audience fit, examples, and editing rules.",
    chips: ["Voice", "Outline", "Examples"]
  },
  social: {
    accent: "bg-pink-600",
    soft: "bg-pink-50 dark:bg-pink-400/10",
    text: "text-pink-700 dark:text-pink-200",
    border: "border-pink-200 dark:border-pink-400/30",
    prompt: "Create an Instagram carousel with a sharp hook, slide-by-slide copy, caption, hashtags, and CTA.",
    chips: ["Hook", "Carousel", "CTA"]
  },
  seo: {
    accent: "bg-emerald-600",
    soft: "bg-emerald-50 dark:bg-emerald-400/10",
    text: "text-emerald-700 dark:text-emerald-200",
    border: "border-emerald-200 dark:border-emerald-400/30",
    prompt: "Create an SEO content brief with keywords, search intent, headings, FAQs, meta title, and meta description.",
    chips: ["Keywords", "Intent", "FAQs"]
  },
  resume: {
    accent: "bg-indigo-600",
    soft: "bg-indigo-50 dark:bg-indigo-400/10",
    text: "text-indigo-700 dark:text-indigo-200",
    border: "border-indigo-200 dark:border-indigo-400/30",
    prompt: "Create an ATS-friendly resume prompt for a target role with skills, impact metrics, keywords, and formatting rules.",
    chips: ["ATS", "Skills", "Impact"]
  },
  business: {
    accent: "bg-teal-700",
    soft: "bg-teal-50 dark:bg-teal-400/10",
    text: "text-teal-700 dark:text-teal-200",
    border: "border-teal-200 dark:border-teal-400/30",
    prompt: "Validate a business idea with target market, problem, USP, competitors, pricing, risks, and launch plan.",
    chips: ["Market", "Pricing", "Risks"]
  },
  marketing: {
    accent: "bg-orange-600",
    soft: "bg-orange-50 dark:bg-orange-400/10",
    text: "text-orange-700 dark:text-orange-200",
    border: "border-orange-200 dark:border-orange-400/30",
    prompt: "Write ad copy with audience, offer, USP, platform constraints, compliance notes, CTA, and variations.",
    chips: ["Offer", "Ads", "CTA"]
  },
  study: {
    accent: "bg-sky-600",
    soft: "bg-sky-50 dark:bg-sky-400/10",
    text: "text-sky-700 dark:text-sky-200",
    border: "border-sky-200 dark:border-sky-400/30",
    prompt: "Create a 30-day learning roadmap with daily tasks, practice projects, checkpoints, quizzes, and resources.",
    chips: ["Roadmap", "Practice", "Quiz"]
  },
  interview: {
    accent: "bg-fuchsia-600",
    soft: "bg-fuchsia-50 dark:bg-fuchsia-400/10",
    text: "text-fuchsia-700 dark:text-fuchsia-200",
    border: "border-fuchsia-200 dark:border-fuchsia-400/30",
    prompt: "Prepare a role-specific mock interview with practical questions, model answers, scoring rubric, and feedback.",
    chips: ["Questions", "Rubric", "Answers"]
  },
  email: {
    accent: "bg-lime-700",
    soft: "bg-lime-50 dark:bg-lime-400/10",
    text: "text-lime-800 dark:text-lime-200",
    border: "border-lime-200 dark:border-lime-400/30",
    prompt: "Write a concise follow-up email with subject lines, recipient context, body structure, and CTA.",
    chips: ["Subject", "Body", "Follow-up"]
  },
  youtube: {
    accent: "bg-red-600",
    soft: "bg-red-50 dark:bg-red-400/10",
    text: "text-red-700 dark:text-red-200",
    border: "border-red-200 dark:border-red-400/30",
    prompt: "Write a YouTube script with hook, chapter flow, retention cues, examples, CTA, title, and description.",
    chips: ["Hook", "Script", "Retention"]
  },
  freelance: {
    accent: "bg-amber-600",
    soft: "bg-amber-50 dark:bg-amber-400/10",
    text: "text-amber-800 dark:text-amber-200",
    border: "border-amber-200 dark:border-amber-400/30",
    prompt: "Write a client-winning proposal with pain point, approach, timeline placeholders, portfolio proof, and CTA.",
    chips: ["Pain point", "Timeline", "CTA"]
  },
  custom: {
    accent: "bg-zinc-700",
    soft: "bg-zinc-100 dark:bg-white/10",
    text: "text-zinc-800 dark:text-zinc-100",
    border: "border-zinc-300 dark:border-white/15",
    prompt: "Create a reusable prompt framework with role, goal, context, process, constraints, and final output.",
    chips: ["Role", "Goal", "Output"]
  }
};

export default function HomeCategoryShowcase() {
  const [selectedId, setSelectedId] = useState<PromptCategoryId>("coding");
  const selected = categories.find((category) => category.id === selectedId) ?? categories[0];
  const style = categoryStyles[selected.id];

  function startCategory() {
    storage.saveForm({ category: selected.id, instruction: style.prompt });
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Explore categories</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">Choose a prompt path and preview the result</h2>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
            Each category has its own style, prompt structure, and starting idea. Select one to see what PrompterAI will prepare.
          </p>
        </div>
        <Link href="/categories" className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10">
          View all categories <ArrowRight size={16} />
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/4">
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4" role="tablist" aria-label="Home prompt categories">
            {categories.map((category) => {
              const itemStyle = categoryStyles[category.id];
              const active = category.id === selected.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="home-category-preview"
                  onClick={() => setSelectedId(category.id)}
                  className={cn(
                    "group min-h-36 rounded-lg border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600",
                    active
                      ? `${itemStyle.border} ${itemStyle.soft}`
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-transparent dark:hover:bg-white/5"
                  )}
                >
                  <span className={cn("mb-3 flex h-10 w-10 items-center justify-center rounded-lg text-white transition", active ? itemStyle.accent : "bg-slate-700 dark:bg-white/15")}>
                    <Icon name={category.icon} size={19} />
                  </span>
                  <span className={cn("block font-semibold", active ? itemStyle.text : "text-slate-950 dark:text-white")}>{category.name}</span>
                  <span className="mt-1 line-clamp-2 block text-sm leading-6 text-slate-600 dark:text-slate-400">{category.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <aside id="home-category-preview" role="tabpanel" className={cn("rounded-lg border p-5", style.border, style.soft)}>
          <div className="flex items-start gap-3">
            <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-white", style.accent)}>
              <Icon name={selected.icon} size={22} />
            </span>
            <div>
              <p className={cn("text-sm font-semibold", style.text)}>Selected category</p>
              <h3 className="mt-1 text-xl font-bold text-slate-950 dark:text-white">{selected.name}</h3>
            </div>
          </div>

          <div className="mt-5 rounded-lg bg-white/75 p-4 dark:bg-black/15">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Starter prompt</p>
            <p className="mt-2 text-sm leading-6 text-slate-800 dark:text-slate-100">{style.prompt}</p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {style.chips.map((chip) => (
              <span key={chip} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                <CheckCircle2 size={13} /> {chip}
              </span>
            ))}
          </div>

          <Link href="/generator" onClick={startCategory} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-950 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200">
            Start with {selected.name} <ArrowRight size={16} />
          </Link>
        </aside>
      </div>
    </section>
  );
}
