import { ArrowRight, LayoutTemplate } from "lucide-react";
import { ButtonLink, Card, PageHero, PageShell } from "@/components/ui/apple";

const templates = [
  { title: "SaaS Landing Page Prompt", category: "Website & App", slug: "website-app", description: "Structure a premium homepage with hero, sections, CTA flow, and UI notes." },
  { title: "React Component Builder", category: "Coding", slug: "coding", description: "Ask for typed components, states, tests, validation, and clean architecture." },
  { title: "Product Image Prompt", category: "Image Generation", slug: "image-generation", description: "Generate polished product visuals with lighting, lens, background, and mood." },
  { title: "Resume Bullet Rewriter", category: "Resume & Career", slug: "resume-career", description: "Rewrite role bullets with impact, metrics, keywords, and ATS-friendly wording." },
  { title: "Ad Copy Variations", category: "Marketing", slug: "marketing", description: "Create hooks, angles, CTAs, and platform-ready campaign variations." },
  { title: "Short Video Script", category: "Video Script", slug: "video-script", description: "Plan hook, scenes, pacing, transitions, and retention beats." }
];

export default function TemplatesPage() {
  return (
    <>
      <PageHero
        eyebrow="Templates"
        title="Start faster with polished prompt templates."
        description="Choose a proven prompt structure, customize the details, and generate a final prompt in seconds."
      />
      <PageShell className="max-w-6xl">
        <div className="grid gap-4 md:grid-cols-2">
          {templates.map((template) => (
            <Card key={template.title} className="group p-5 transition hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_45px_rgba(0,0,0,0.07)]">
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f5f5f7] text-[#0071e3]">
                  <LayoutTemplate size={20} />
                </span>
                <span className="rounded-full bg-[#f5f5f7] px-3 py-1 text-xs font-semibold text-[#6e6e73]">{template.category}</span>
              </div>
              <h2 className="mt-5 text-lg font-semibold text-[#1d1d1f]">{template.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#6e6e73]">{template.description}</p>
              <ButtonLink href={`/prompt-generator?category=${template.slug}&idea=${encodeURIComponent(template.title)}`} variant="secondary" className="mt-5">
                Use template <ArrowRight size={16} />
              </ButtonLink>
            </Card>
          ))}
        </div>
      </PageShell>
    </>
  );
}
