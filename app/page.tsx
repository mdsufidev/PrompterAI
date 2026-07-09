import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  Code2,
  FileText,
  Image,
  Laptop,
  Megaphone,
  PlaySquare,
  Sparkles,
  StickyNote
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Category = {
  title: string;
  slug: string;
  description: string;
  icon: LucideIcon;
};

const categories: Category[] = [
  { title: "Website & App", slug: "website-app", description: "Product screens, SaaS flows, landing pages, and app UX.", icon: Laptop },
  { title: "Coding", slug: "coding", description: "Implementation prompts for APIs, components, tests, and debugging.", icon: Code2 },
  { title: "Image Generation", slug: "image-generation", description: "Detailed visual prompts for products, portraits, and scenes.", icon: Image },
  { title: "Resume & Career", slug: "resume-career", description: "ATS resumes, profiles, cover letters, and interview prep.", icon: FileText },
  { title: "Marketing", slug: "marketing", description: "Ads, hooks, campaigns, funnels, and launch messaging.", icon: Megaphone },
  { title: "Video Script", slug: "video-script", description: "Shorts, explainers, intros, scenes, and retention flows.", icon: PlaySquare },
  { title: "Study", slug: "study", description: "Study plans, notes, quizzes, summaries, and learning roadmaps.", icon: StickyNote },
  { title: "Business", slug: "business", description: "Strategy, validation, research, operations, and planning.", icon: BriefcaseBusiness }
];

const examples = [
  "Create a premium SaaS landing page prompt with sections, copy, and UX notes",
  "Generate a React component prompt with states, validation, and tests",
  "Write an image prompt for a clean product hero shot on a white background",
  "Improve a resume prompt for a senior frontend developer role",
  "Create Google Ads prompt variations for a new AI productivity tool",
  "Build a 30-day study roadmap prompt for learning Next.js"
];

const faqs = [
  {
    question: "Which AI tools does PrompterAI support?",
    answer: "You can use the generated prompts with ChatGPT, Gemini, Groq, Claude, Cursor, Midjourney, and most modern AI tools."
  },
  {
    question: "Do I need technical knowledge?",
    answer: "No. Choose a category, describe your idea in simple words, and PrompterAI structures the prompt for you."
  },
  {
    question: "Can I start from examples?",
    answer: "Yes. Popular examples open the generator with a ready starting idea so you can edit and generate quickly."
  },
  {
    question: "Is this only for writing prompts?",
    answer: "No. You can create prompts for coding, UI design, resumes, marketing, images, videos, study plans, and business work."
  }
];

const steps = [
  {
    title: "Select Category",
    description: "Choose the type of result you want so the generator uses the right structure from the start."
  },
  {
    title: "Add Details",
    description: "Describe your idea, audience, style, constraints, and any context the AI should know."
  },
  {
    title: "Generate Prompt",
    description: "Get a polished, ready-to-use prompt with clear sections and practical output instructions."
  }
];

export default function HomePage() {
  return (
    <div className="home-page overflow-hidden bg-neutral-50 text-neutral-900 transition-colors duration-300 dark:!bg-neutral-950 dark:text-neutral-100">
      <HeroSection />
      <CategorySection />
      <HowItWorksSection />
      <ExamplesSection />
      <FaqSection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative bg-white transition-colors duration-300 dark:!bg-neutral-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(circle_at_50%_0%,rgba(0,113,227,0.14),rgba(255,255,255,0)_62%)] dark:bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.18),rgba(10,10,11,0)_62%)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[1.04fr_0.96fr] lg:px-8 lg:py-12">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/80 px-4 py-2 text-sm font-medium text-neutral-600 shadow-sm backdrop-blur-xl transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-900/80 dark:text-neutral-400">
            <Sparkles size={16} className="text-[#ffffff]" />
            Prompt generator for modern AI tools
          </div>

          <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-100 sm:text-6xl lg:text-7xl">
            Create better AI prompts in seconds.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600 dark:text-neutral-400 sm:text-xl">
            Choose a category, describe your idea, and get a ready-to-use prompt for ChatGPT, Gemini, Groq, Claude, and more.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/prompt-generator" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-neutral-950 hover:shadow-md active:bg-black dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 dark:active:bg-neutral-300">
              Generate Prompt
              <ArrowRight size={18} className="text-white dark:text-neutral-950" />
            </Link>
            <Link href="#categories" className="inline-flex h-12 items-center justify-center rounded-full border border-neutral-200 bg-white px-6 text-sm font-semibold text-neutral-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-neutral-50 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800">
              Explore Categories
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 text-sm text-neutral-600 dark:text-neutral-400">
            {["No clutter", "Copy-ready output", "Fast workflow"].map((item) => (
              <span key={item} className="inline-flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-1.5 transition-colors duration-300 dark:bg-neutral-900">
                <Check size={14} className="text-[#0071e3]" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <PromptPreviewCard />
      </div>
    </section>
  );
}

function PromptPreviewCard() {
  return (
    <div className="relative">
      <div className="absolute -inset-8 rounded-[42px] bg-[radial-gradient(circle_at_50%_20%,rgba(0,113,227,0.16),rgba(255,255,255,0)_58%)] blur-2xl dark:bg-[radial-gradient(circle_at_50%_20%,rgba(59,130,246,0.22),rgba(10,10,11,0)_58%)]" />
      <div className="relative rounded-[34px] border border-neutral-200 bg-white/85 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.08)] backdrop-blur-xl transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-900/85 dark:shadow-none">
        <div className="rounded-[28px] border border-neutral-200 bg-neutral-50 p-5 transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">Prompt preview</p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">Website & App prompt</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0071e3] shadow-sm dark:bg-neutral-900 dark:shadow-none">ChatGPT</span>
          </div>

          <div className="mt-5 space-y-3">
            <PreviewBlock title="Role" text="Act as a Senior UX/UI Architect for a premium SaaS product." />
            <PreviewBlock title="Goal" text="Create a clean landing page with strong hierarchy, responsive sections, and clear CTA flow." />
            <PreviewBlock title="Output" text="Return layout, components, design system, interaction states, and final checklist." />
          </div>

          <div className="mt-5 rounded-2xl bg-white p-4 shadow-sm transition-colors duration-300 dark:bg-neutral-900 dark:shadow-none">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-neutral-500 dark:text-neutral-500">
              <span>Prompt strength</span>
              <span className="text-neutral-900 dark:text-neutral-100">94%</span>
            </div>
            <div className="h-2 rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div className="h-2 w-[94%] rounded-full bg-[#0071e3]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PreviewBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm transition-colors duration-300 dark:bg-neutral-900 dark:shadow-none">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-500">{title}</p>
      <p className="mt-2 text-sm leading-6 text-neutral-900 dark:text-neutral-100">{text}</p>
    </div>
  );
}

function CategorySection() {
  return (
    <section id="categories" className="mx-auto max-w-7xl px-4 py-10 transition-colors duration-300 sm:px-6 lg:px-8 lg:py-12">
      <SectionHeading eyebrow="Categories" title="Choose the right prompt path." description="Each category opens the generator with the right context, fields, and structure for your task." />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/prompt-generator?category=${category.slug}`}
            className="group rounded-[26px] border border-neutral-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_45px_rgba(0,0,0,0.07)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071e3] active:scale-[0.99] dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none dark:hover:bg-neutral-800"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-900 transition group-hover:bg-neutral-900 group-hover:text-white dark:bg-neutral-800 dark:text-neutral-100 dark:group-hover:bg-white dark:group-hover:text-neutral-950">
              <category.icon size={20} />
            </div>
            <div className="mt-5 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">{category.title}</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{category.description}</p>
              </div>
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0071e3] transition group-hover:translate-x-0.5 dark:bg-blue-500/10 dark:text-blue-400">
                <ChevronRight size={16} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-white transition-colors duration-300 dark:!bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <SectionHeading eyebrow="How It Works" title="A simple flow that stays out of your way." description="No complicated setup. PrompterAI keeps the process focused so users can move from idea to copy-ready prompt quickly." />

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="rounded-[28px] border border-neutral-200 bg-neutral-50 p-6 shadow-sm transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900">{index + 1}</div>
              <h3 className="mt-6 text-lg font-semibold text-neutral-900 dark:text-neutral-100">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExamplesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <SectionHeading eyebrow="Popular examples" title="Start with a real prompt idea." description="Clickable examples help users skip the blank page and customize from a practical starting point." />

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {examples.map((example) => (
          <Link
            key={example}
            href={`/prompt-generator?idea=${encodeURIComponent(example)}`}
            className="group flex items-center justify-between gap-4 rounded-[24px] border border-neutral-200 bg-white p-5 text-sm font-semibold text-neutral-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_16px_38px_rgba(0,0,0,0.06)] active:scale-[0.99] dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:shadow-none dark:hover:bg-neutral-800"
          >
            <span className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                <Sparkles size={15} />
              </span>
              <span className="leading-6">{example}</span>
            </span>
            <ArrowRight size={18} className="shrink-0 text-[#0071e3] transition group-hover:translate-x-0.5 dark:text-blue-400" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function FaqSection() {
  return (
    <section className="bg-white transition-colors duration-300 dark:!bg-neutral-950">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <SectionHeading eyebrow="FAQ" title="Questions before you generate." description="Short answers for users who want to understand the workflow before starting." centered />

        <div className="mt-8 grid gap-3">
          {faqs.map((item) => (
            <details key={item.question} className="group rounded-[24px] border border-neutral-200 bg-neutral-50 p-5 shadow-sm transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-neutral-900 dark:text-neutral-100">
                {item.question}
                <ChevronRight size={18} className="shrink-0 text-neutral-500 transition group-open:rotate-90 dark:text-neutral-400" />
              </summary>
              <p className="mt-4 text-sm leading-7 text-neutral-600 dark:text-neutral-400">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered
}: {
  eyebrow: string;
  title: string;
  description: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-3xl"}>
      <p className="text-sm font-semibold text-[#0071e3]">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 sm:text-4xl">{title}</h2>
      <p className="mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-400">{description}</p>
    </div>
  );
}
