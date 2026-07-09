import { Mail, MessageSquare, Sparkles } from "lucide-react";
import { Card, PageHero, PageShell } from "@/components/ui/apple";

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Questions, feedback, or partnerships."
        description="PrompterAI is designed to stay simple. Reach out through your preferred support channel for feedback, ideas, and collaboration."
      />
      <PageShell className="max-w-4xl">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: MessageSquare, title: "Feedback", text: "Share what feels useful, confusing, or missing from the generator." },
            { icon: Sparkles, title: "Feature ideas", text: "Suggest templates, categories, workflows, or quality improvements." },
            { icon: Mail, title: "Partnerships", text: "Discuss integrations, collaborations, or product opportunities." }
          ].map((item) => (
            <Card key={item.title} className="p-6">
              <item.icon size={22} className="text-[#0071e3]" />
              <h2 className="mt-5 text-lg font-semibold text-[#1d1d1f]">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#6e6e73]">{item.text}</p>
            </Card>
          ))}
        </div>
      </PageShell>
    </>
  );
}
