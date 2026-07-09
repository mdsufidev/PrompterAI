import type { Category } from "@/types/prompt";

export const categories: Category[] = [
  {
    id: "coding",
    name: "Coding / Development",
    description: "Apps, scripts, debugging, architecture, and code reviews.",
    icon: "Code2",
    placeholder: "Example: Build a React dashboard with login, user profile, charts, dark mode, and mobile responsive design.",
    sample: "Build a React dashboard with login, user profile, charts, dark mode, and mobile responsive design."
  },
  {
    id: "design",
    name: "Website / UI UX Design",
    description: "Product screens, landing pages, flows, and design systems.",
    icon: "PenTool",
    placeholder: "Example: Design a premium SaaS analytics dashboard for small business owners.",
    sample: "Design a premium SaaS analytics dashboard for small business owners with onboarding, reports, billing, and team settings."
  },
  {
    id: "image",
    name: "Image Generation",
    description: "Detailed visual prompts for portraits, products, scenes, and art.",
    icon: "Image",
    placeholder: "Example: Create a cinematic portrait of a young developer sitting in a dark room with neon blue lighting.",
    sample: "Create a cinematic portrait of a young developer sitting in a dark room with neon blue lighting."
  },
  {
    id: "video",
    name: "Video Generation",
    description: "Storyboards, shots, motion direction, and scene prompts.",
    icon: "Video",
    placeholder: "Example: Create a 20-second product launch video for a modern note-taking app.",
    sample: "Create a 20-second product launch video for a modern note-taking app with clean UI shots and energetic pacing."
  },
  {
    id: "content",
    name: "Content Writing",
    description: "Articles, captions, scripts, product copy, and newsletters.",
    icon: "FileText",
    placeholder: "Example: Write a helpful LinkedIn article about using AI tools for daily productivity.",
    sample: "Write a helpful LinkedIn article about using AI tools for daily productivity without sounding generic."
  },
  {
    id: "social",
    name: "Social Media Post",
    description: "Platform-ready posts, hooks, captions, and content calendars.",
    icon: "Share2",
    placeholder: "Example: Create an Instagram carousel about five habits for better focus.",
    sample: "Create an Instagram carousel about five habits for better focus for students and young professionals."
  },
  {
    id: "seo",
    name: "SEO / Blog Writing",
    description: "SEO briefs, outlines, meta titles, and search-focused content.",
    icon: "Search",
    placeholder: "Example: Create an SEO blog outline for best free PDF tools online.",
    sample: "Create an SEO blog outline for best free PDF tools online with keywords, FAQs, and meta description."
  },
  {
    id: "resume",
    name: "Resume / Cover Letter",
    description: "ATS resumes, cover letters, summaries, and profile rewrites.",
    icon: "BriefcaseBusiness",
    placeholder: "Example: Create an ATS-friendly Java Full Stack Developer resume for a fresher.",
    sample: "Create an ATS-friendly Java Full Stack Developer resume for a fresher."
  },
  {
    id: "business",
    name: "Business Idea",
    description: "Validate ideas, define offers, markets, pricing, and launch plans.",
    icon: "Lightbulb",
    placeholder: "Example: Validate a browser-based productivity tool for freelancers.",
    sample: "Validate a browser-based productivity tool for freelancers with monetization, competitors, and launch plan."
  },
  {
    id: "marketing",
    name: "Marketing / Ads",
    description: "Ad copy, funnels, positioning, landing pages, and campaigns.",
    icon: "Megaphone",
    placeholder: "Example: Write Google Ads copy for an online PDF and image tools website.",
    sample: "Write Google Ads copy for an online PDF and image tools website."
  },
  {
    id: "study",
    name: "Study / Learning",
    description: "Study plans, notes, explanations, quizzes, and learning paths.",
    icon: "GraduationCap",
    placeholder: "Example: Create a 30-day roadmap to learn TypeScript and Next.js.",
    sample: "Create a 30-day roadmap to learn TypeScript and Next.js with daily tasks and practice projects."
  },
  {
    id: "interview",
    name: "Job Interview Preparation",
    description: "Interview questions, mock interviews, answers, and prep plans.",
    icon: "MessagesSquare",
    placeholder: "Example: Prepare me for a React developer interview with practical questions.",
    sample: "Prepare me for a React developer interview with practical questions, model answers, and coding rounds."
  },
  {
    id: "email",
    name: "Email Writing",
    description: "Cold emails, replies, follow-ups, newsletters, and support emails.",
    icon: "Mail",
    placeholder: "Example: Write a polite follow-up email after a client proposal.",
    sample: "Write a polite follow-up email after a client proposal for website redesign services."
  },
  {
    id: "youtube",
    name: "YouTube Script",
    description: "Hooks, full scripts, chapters, titles, and descriptions.",
    icon: "Youtube",
    placeholder: "Example: Write a YouTube script about building a portfolio website with Next.js.",
    sample: "Write a YouTube script about building a portfolio website with Next.js, including hook, chapters, and CTA."
  },
  {
    id: "freelance",
    name: "Freelancing Proposal",
    description: "Client-winning proposals, scopes, timelines, and questions.",
    icon: "Handshake",
    placeholder: "Example: Write an Upwork proposal for a Shopify speed optimization project.",
    sample: "Write an Upwork proposal for a Shopify speed optimization project with clear scope and credibility."
  },
  {
    id: "custom",
    name: "Custom Prompt",
    description: "Create a flexible prompt for any task or workflow.",
    icon: "Sparkles",
    placeholder: "Example: Create a reusable prompt for planning weekly business tasks.",
    sample: "Create a reusable prompt for planning weekly business tasks and prioritizing high-impact work."
  }
];

export const getCategory = (id: string) => categories.find((category) => category.id === id) ?? categories[15];
