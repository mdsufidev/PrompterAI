"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronRight, LayoutList } from "lucide-react";
import Icon from "@/components/Icon";
import { categories } from "@/lib/categories";
import { storage } from "@/lib/storage";
import { cn } from "@/lib/utils";
import type { Category, PromptCategoryId } from "@/types/prompt";

type CategoryDetail = {
  bestFor: string[];
  sections: string[];
  examples: string[];
  outcome: string;
};

const categoryDetails: Record<PromptCategoryId, CategoryDetail> = {
  coding: {
    bestFor: ["App features", "Debugging", "Architecture", "Code reviews"],
    sections: ["Role", "Stack", "Requirements", "Folder structure", "Validation", "Testing"],
    examples: ["React dashboard with auth", "API route refactor", "Bug reproduction prompt"],
    outcome: "A technical prompt with implementation details, constraints, and quality expectations."
  },
  design: {
    bestFor: ["Landing pages", "Dashboards", "Design systems", "UX flows"],
    sections: ["Audience", "Layout", "User flow", "Components", "States", "Accessibility"],
    examples: ["SaaS dashboard UX", "Mobile onboarding flow", "Premium portfolio page"],
    outcome: "A product-ready design prompt with hierarchy, states, responsive behavior, and usability guidance."
  },
  image: {
    bestFor: ["Product visuals", "Portraits", "Scenes", "Concept art"],
    sections: ["Subject", "Composition", "Lighting", "Camera", "Style", "Negative prompt"],
    examples: ["Cinematic portrait", "Product hero image", "Minimal app illustration"],
    outcome: "A visual prompt with enough detail for consistent, high-quality image generation."
  },
  video: {
    bestFor: ["Product videos", "Short ads", "Storyboards", "Scene direction"],
    sections: ["Duration", "Shots", "Motion", "Pacing", "Lighting", "Audio notes"],
    examples: ["20-second launch video", "App walkthrough", "Social ad storyboard"],
    outcome: "A structured video prompt with shot-by-shot direction and production details."
  },
  content: {
    bestFor: ["Articles", "Newsletters", "Product copy", "Explainers"],
    sections: ["Audience", "Angle", "Voice", "Outline", "Examples", "Editing rules"],
    examples: ["LinkedIn article", "Product announcement", "Newsletter draft"],
    outcome: "A writing prompt that defines voice, structure, constraints, and final output."
  },
  social: {
    bestFor: ["Captions", "Carousels", "Threads", "Content calendars"],
    sections: ["Platform", "Hook", "Format", "CTA", "Hashtags", "Variations"],
    examples: ["Instagram carousel", "LinkedIn post", "X thread"],
    outcome: "A platform-aware prompt with hooks, structure, and reusable variations."
  },
  seo: {
    bestFor: ["Blog outlines", "SEO briefs", "Meta tags", "FAQs"],
    sections: ["Keywords", "Intent", "Headings", "FAQs", "Meta title", "Internal links"],
    examples: ["SEO blog outline", "Keyword content brief", "FAQ cluster"],
    outcome: "A search-focused prompt with structure, metadata, and natural keyword placement."
  },
  resume: {
    bestFor: ["ATS resumes", "Cover letters", "Profile summaries", "Role targeting"],
    sections: ["Role target", "Experience", "Skills", "Keywords", "Impact", "Formatting"],
    examples: ["Fresher resume", "Career switch cover letter", "LinkedIn summary"],
    outcome: "A career prompt optimized for clarity, ATS alignment, and recruiter readability."
  },
  business: {
    bestFor: ["Idea validation", "Offers", "Pricing", "Launch plans"],
    sections: ["Problem", "Market", "USP", "Competitors", "Pricing", "Risks"],
    examples: ["SaaS idea validation", "Freelance offer", "Launch checklist"],
    outcome: "A business prompt that turns an idea into a practical validation and execution plan."
  },
  marketing: {
    bestFor: ["Ads", "Funnels", "Positioning", "Campaign briefs"],
    sections: ["Audience", "Offer", "USP", "Channel", "CTA", "Compliance"],
    examples: ["Google Ads copy", "Landing page messaging", "Campaign angles"],
    outcome: "A marketing prompt with persuasive positioning, variants, and conversion constraints."
  },
  study: {
    bestFor: ["Study plans", "Quizzes", "Learning paths", "Notes"],
    sections: ["Level", "Goal", "Schedule", "Practice", "Checks", "Resources"],
    examples: ["30-day roadmap", "Exam revision plan", "Topic explainer"],
    outcome: "A learning prompt with clear steps, practice tasks, and progress checks."
  },
  interview: {
    bestFor: ["Mock interviews", "Question banks", "Answer practice", "Prep plans"],
    sections: ["Role", "Seniority", "Topics", "Questions", "Rubric", "Feedback"],
    examples: ["React interview prep", "HR mock interview", "System design practice"],
    outcome: "An interview prompt with targeted questions, model answers, and evaluation criteria."
  },
  email: {
    bestFor: ["Cold emails", "Follow-ups", "Replies", "Support messages"],
    sections: ["Recipient", "Context", "Subject", "Body", "CTA", "Follow-up"],
    examples: ["Client follow-up", "Cold outreach", "Support reply"],
    outcome: "An email prompt with clear intent, concise wording, and useful variants."
  },
  youtube: {
    bestFor: ["Scripts", "Hooks", "Chapters", "Descriptions"],
    sections: ["Hook", "Audience", "Flow", "Retention", "CTA", "Description"],
    examples: ["Tutorial script", "Product review", "Educational video"],
    outcome: "A video script prompt with pacing, structure, and viewer retention cues."
  },
  freelance: {
    bestFor: ["Upwork proposals", "Client replies", "Scopes", "Discovery questions"],
    sections: ["Pain point", "Approach", "Skills", "Timeline", "Portfolio", "CTA"],
    examples: ["Shopify proposal", "Website redesign pitch", "Client discovery response"],
    outcome: "A proposal prompt that sounds specific, credible, and client-focused."
  },
  custom: {
    bestFor: ["Reusable workflows", "Unique tasks", "Personal systems", "Open-ended prompts"],
    sections: ["Role", "Goal", "Context", "Constraints", "Process", "Output"],
    examples: ["Weekly planning prompt", "Decision framework", "Research assistant"],
    outcome: "A flexible prompt with clear placeholders and reusable structure."
  }
};

export default function CategoryExplorer() {
  const [selectedId, setSelectedId] = useState<PromptCategoryId>("design");
  const selected = useMemo(() => categories.find((category) => category.id === selectedId) ?? categories[0], [selectedId]);
  const detail = categoryDetails[selected.id];
  const related = useMemo(() => getRelatedCategories(selected), [selected]);

  function startWithCategory() {
    storage.saveForm({ category: selected.id, instruction: selected.sample });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      <section className="mb-8 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)] lg:items-end">
        <div>
          <p className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
            <LayoutList size={16} /> Category explorer
          </p>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">Explore prompt categories without the clutter</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-400">
            Pick one category to see its purpose, common use cases, suggested prompt sections, and a quick path into the generator.
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/4">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">Page flow</p>
          <div className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-slate-400 sm:grid-cols-3">
            {["Choose category", "Review details", "Start generating"].map((step, index) => (
              <div key={step} className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 dark:bg-white/5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white dark:bg-white dark:text-slate-950">{index + 1}</span>
                {step}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <nav aria-label="Prompt categories" className="rounded-lg border border-slate-200 bg-white p-2 dark:border-white/10 dark:bg-white/4 lg:sticky lg:top-24 lg:self-start">
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
            {categories.map((category) => {
              const active = category.id === selected.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(category.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border px-3 py-3 text-left text-sm transition",
                    active
                      ? "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-100"
                      : "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/5"
                  )}
                >
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", active ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950" : "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200")}>
                    <Icon name={category.icon} size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{category.name}</span>
                    <span className="block truncate text-xs opacity-75">{category.description}</span>
                  </span>
                  <ChevronRight className={cn("hidden shrink-0 sm:block", active ? "opacity-100" : "opacity-35")} size={16} />
                </button>
              );
            })}
          </div>
        </nav>

        <section aria-labelledby="selected-category-title" className="grid gap-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950">
                  <Icon name={selected.icon} size={22} />
                </span>
                <div>
                  <h2 id="selected-category-title" className="text-2xl font-bold text-slate-950 dark:text-white">{selected.name}</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">{selected.description}</p>
                </div>
              </div>
              <Link
                href="/generator"
                onClick={startWithCategory}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-950 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              >
                Use this category <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
            <div className="grid gap-5">
              <InfoBlock title="Best For" items={detail.bestFor} />
              <InfoBlock title="Prompt Sections Included" items={detail.sections} />
              <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/4">
                <h3 className="font-semibold text-slate-950 dark:text-white">Example Starting Ideas</h3>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {detail.examples.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => {
                        storage.saveForm({ category: selected.id, instruction: example });
                        window.location.href = "/generator";
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-left text-sm font-medium text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:border-blue-300/60 dark:hover:bg-blue-300/10"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <aside className="grid gap-5">
              <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/4">
                <h3 className="font-semibold text-slate-950 dark:text-white">Expected Result</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{detail.outcome}</p>
                <div className="mt-4 rounded-lg bg-slate-50 p-4 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Sample idea</p>
                  <p className="mt-2 text-sm leading-6 text-slate-800 dark:text-slate-100">{selected.sample}</p>
                </div>
              </section>

              <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/4">
                <h3 className="font-semibold text-slate-950 dark:text-white">Related Categories</h3>
                <div className="mt-3 grid gap-2">
                  {related.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setSelectedId(category.id)}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-left text-sm transition hover:border-blue-300 hover:bg-slate-50 dark:border-white/10 dark:hover:border-blue-300/60 dark:hover:bg-white/5"
                    >
                      <Icon name={category.icon} size={16} />
                      <span className="font-medium text-slate-800 dark:text-slate-100">{category.name}</span>
                    </button>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}

function InfoBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/4">
      <h3 className="font-semibold text-slate-950 dark:text-white">{title}</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item} className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-white/5 dark:text-slate-200">
            <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={16} />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function getRelatedCategories(selected: Category) {
  return categories.filter((category) => category.id !== selected.id).slice(0, 4);
}
