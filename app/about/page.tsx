import { Card, PageHero, PageShell } from "@/components/ui/apple";

const points = [
  "Turns rough ideas into structured AI-ready prompts.",
  "Supports everyday users across coding, design, study, business, and creative work.",
  "Keeps the workflow simple: choose a category, add context, generate, copy."
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="PrompterAI makes prompt writing simpler."
        description="A clean prompt generation workspace for people who want better results from AI tools without wrestling with structure, tone, and formatting."
      />
      <PageShell className="max-w-4xl">
        <Card className="p-6 sm:p-8">
          <p className="text-lg leading-8 text-[#6e6e73]">
            PrompterAI helps people turn rough ideas into structured prompts for AI tools. Choose a category, add relevant details, and generate a prompt that is ready to use.
          </p>
          <div className="mt-8 grid gap-3">
            {points.map((point) => (
              <div key={point} className="rounded-2xl bg-[#f5f5f7] px-4 py-3 text-sm font-medium text-[#1d1d1f]">
                {point}
              </div>
            ))}
          </div>
        </Card>
      </PageShell>
    </>
  );
}
