import { ArrowRight, BriefcaseBusiness, Code2, FileText, Image, Laptop, Megaphone, PlaySquare, StickyNote } from "lucide-react";
import { ButtonLink, Card, PageHero, PageShell } from "@/components/ui/apple";

const categories = [
  { title: "Website & App", slug: "website-app", description: "Websites, SaaS apps, mobile screens, and user flows.", icon: Laptop },
  { title: "Coding", slug: "coding", description: "Code generation, debugging, tests, and architecture.", icon: Code2 },
  { title: "Image Generation", slug: "image-generation", description: "Visual prompts for AI image generation tools.", icon: Image },
  { title: "Resume & Career", slug: "resume-career", description: "Resumes, profiles, cover letters, and interviews.", icon: FileText },
  { title: "Marketing", slug: "marketing", description: "Campaigns, ad copy, hooks, and product messaging.", icon: Megaphone },
  { title: "Video Script", slug: "video-script", description: "Short-form scripts, explainers, intros, and outlines.", icon: PlaySquare },
  { title: "Study", slug: "study", description: "Study plans, notes, summaries, quizzes, and flashcards.", icon: StickyNote },
  { title: "Business", slug: "business", description: "Strategy, planning, research, operations, and SOPs.", icon: BriefcaseBusiness }
];

export default function CategoriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Categories"
        title="Pick the right prompt path."
        description="PrompterAI opens the generator with relevant fields, structure, and context for the category you choose."
      />
      <PageShell>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Card key={category.slug} className="group p-5 transition hover:-translate-y-1 hover:bg-white hover:shadow-[0_18px_45px_rgba(0,0,0,0.07)] dark:hover:bg-neutral-800 dark:hover:shadow-none">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-900 transition group-hover:bg-neutral-900 group-hover:text-white dark:bg-neutral-800 dark:text-neutral-100 dark:group-hover:bg-white dark:group-hover:text-neutral-950">
                <category.icon size={22} />
              </span>
              <h2 className="mt-2 text-lg font-semibold text-[#1d1d1f]">{category.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#6e6e73]">{category.description}</p>
              <ButtonLink href={`/prompt-generator?category=${category.slug}`} variant="secondary" className="mt-5 w-full">
                Open category <ArrowRight size={16} />
              </ButtonLink>
            </Card>
          ))}
        </div>
      </PageShell>
    </>
  );
}
