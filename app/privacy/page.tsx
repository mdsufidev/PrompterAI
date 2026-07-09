import { Card, PageHero, PageShell } from "@/components/ui/apple";

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="Privacy Policy"
        description="PrompterAI is designed as a simple prompt generation website. Avoid entering sensitive personal data into generated prompts unless you trust the target AI tool you use."
      />
      <PageShell className="max-w-3xl">
        <Card className="p-6 sm:p-8">
          <p className="leading-8 text-[#6e6e73]">
            Your prompt details may be sent to the selected AI provider only to generate your result. Keep private, financial, legal, medical, or confidential business information out of prompts unless you are comfortable sharing it with that provider.
          </p>
        </Card>
      </PageShell>
    </>
  );
}
