import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ButtonLink, Card, PageHero, PageShell } from "@/components/ui/apple";

const steps = [
  { title: "Select Category", text: "Start with a category such as Coding, Website & App, Marketing, Study, or Image Generation." },
  { title: "Add Details", text: "Fill in only the fields that matter for that category and describe the result you want." },
  { title: "Generate Prompt", text: "Get a structured prompt with role, context, requirements, constraints, and output rules." }
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How It Works"
        title="From rough idea to ready prompt."
        description="PrompterAI keeps the flow simple, focused, and fast so anyone can create better prompts without learning prompt engineering first."
      >
        <ButtonLink href="/prompt-generator">
          Generate a Prompt <ArrowRight size={18} />
        </ButtonLink>
      </PageHero>
      <PageShell className="max-w-6xl">
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <Card key={step.title} className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1d1d1f] text-sm font-semibold text-white">{index + 1}</div>
              <h2 className="mt-6 text-lg font-semibold text-[#1d1d1f]">{step.title}</h2>
              <p className="mt-3 text-sm leading-6 text-[#6e6e73]">{step.text}</p>
              <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#0071e3]">
                <CheckCircle2 size={16} />
                Designed for speed
              </div>
            </Card>
          ))}
        </div>
      </PageShell>
    </>
  );
}
