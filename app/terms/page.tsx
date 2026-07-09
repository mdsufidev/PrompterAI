import { Card, PageHero, PageShell } from "@/components/ui/apple";

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Terms"
        title="Terms of use"
        description="PrompterAI provides prompt-generation assistance. Review generated prompts before using them in production or with third-party AI systems."
      />
      <PageShell className="max-w-3xl">
        <Card className="p-6 sm:p-8">
          <p className="leading-8 text-[#6e6e73]">
            Generated prompts are provided as helpful drafts. You are responsible for checking accuracy, suitability, compliance, and safety before using them in real projects, client work, or automated systems.
          </p>
        </Card>
      </PageShell>
    </>
  );
}
