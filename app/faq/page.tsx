import { ChevronRight } from "lucide-react";
import { PageHero, PageShell } from "@/components/ui/apple";

const faqs = [
  {
    question: "Which AI tools can I use these prompts with?",
    answer: "PrompterAI structures prompts for ChatGPT, Gemini, Groq, Claude, Cursor, Midjourney, and other modern AI tools."
  },
  {
    question: "Do I need an account?",
    answer: "No. You can use the public generator flow without creating an account."
  },
  {
    question: "Can I choose a category first?",
    answer: "Yes. Category and template cards open the generator with relevant fields already prepared."
  },
  {
    question: "Are generated prompts production-ready?",
    answer: "They are designed to be copy-ready drafts. Review the output before using it for professional, client, or production work."
  }
];

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title="Answers before you generate."
        description="A few quick notes about how PrompterAI works and how to get better results."
      />
      <PageShell className="max-w-4xl">
        <div className="grid gap-3">
          {faqs.map((item) => (
            <details key={item.question} className="group rounded-[24px] border border-black/6 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-[#1d1d1f]">
                {item.question}
                <ChevronRight size={18} className="shrink-0 text-[#86868b] transition group-open:rotate-90" />
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#6e6e73]">{item.answer}</p>
            </details>
          ))}
        </div>
      </PageShell>
    </>
  );
}
