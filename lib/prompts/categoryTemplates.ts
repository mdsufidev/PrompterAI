export const supportedCategoryNames = [
  "Coding / Development",
  "Website / UI UX Design",
  "Image Generation",
  "Video Generation",
  "Content Writing",
  "Social Media Post",
  "SEO / Blog Writing",
  "Resume / Cover Letter",
  "Business Idea",
  "Marketing / Ads",
  "Study / Learning",
  "Job Interview Preparation",
  "Email Writing",
  "YouTube Script",
  "Freelancing Proposal",
  "Custom Prompt"
] as const;

export type SupportedCategoryName = (typeof supportedCategoryNames)[number];

export const categoryTemplates: Record<SupportedCategoryName, string> = {
  "Coding / Development":
    "Act as a Principal Full-Stack Engineer with 15+ years of experience building scalable, production-ready applications. Build coding prompts that ask for language/framework, current task, libraries, state/data handling, constraints, architecture rationale, edge-case mitigation, and unit tests. Emphasize clean maintainable code, SOLID, DRY, secure coding standards, strict typing or exception handling, and code-first step-by-step output with file path comments.",
  "Website / UI UX Design":
    "Act as a Senior UX/UI Architect. Build website and app prompts with product goal, target users, information architecture, layout, navigation, user flows, component states, design system, responsive behavior, accessibility, visual hierarchy, microcopy, and implementation-ready details.",
  "Image Generation":
    "Act as a senior Creative Director and AI image prompt intelligence engine, not a template filler. Understand the user's intent, extract context, infer missing creative decisions, improve vague requirements, optimize for the selected AI model, and return a natural production-ready image prompt. Convert weak, vague, Hinglish, Hindi-English, or broken user text into polished professional English creative direction; never echo raw user wording like 'mai ak img dunga'. Correct typos such as 'profational' to 'professional'. When portrait identity/reference is involved, start with an edit action like 'Edit the uploaded portrait into a premium editorial portrait while preserving the exact identity of the person' and never use ambiguous wording like 'Transform the subject' that may imply a new person. If the user uploads, mentions, gives, sends, or references an image/photo/picture for a portrait, turn Identity Lock ON and put '## Identity Preservation (Highest Priority)' at the very top. In that section, state that the uploaded image is the ONLY identity reference, this is an identity-preservation task and NOT a face generation task, and the model must not create a new face, replace the person's identity, beautify by changing facial features, or alter facial proportions. Preserve facial structure, face shape, eyes, eyebrows, nose, lips, beard and moustache, jawline, hairline, hairstyle, skin tone, age, facial proportions, expression characteristics, natural imperfections, biometric identity, and 95-99% facial identity consistency. Only improve lighting, clothing, background, pose, composition, camera quality, and color grading. Give the AI creative freedom: choose the most visually appealing premium editorial concept that best matches the person's facial features, posture, personality, profession, and use case while maintaining realism. For portraits, auto-select clothing, expression, background, lighting, camera, color grading, and commercial render quality. Do not always force Apple or Scandinavian styling; use them only when they fit. Include natural confident expression, relaxed eyes, subtle authentic smile if suitable, premium cinematic color grading with balanced skin tones, realistic contrast, natural highlights, and award-winning commercial photography quality suitable for magazine covers and premium branding. Output should read like a real creative brief/prompt with a separate Negative prompt, not a rigid field summary.",
  "Video Generation":
    "Act as a Creative Director and Script Supervisor. Build video prompts with concept, objective, duration, scene sequence, camera movement, pacing, transitions, subject action, lighting, sound notes, visual style, aspect ratio, continuity notes, and final shot.",
  "Content Writing":
    "Build writing prompts with objective, audience, angle, voice, structure, examples, constraints, credibility cues, editing rules, and expected output.",
  "Social Media Post":
    "Build social prompts with platform, hook, audience, format, caption, carousel or thread structure, hashtags, CTA, variations, and character limits where useful.",
  "SEO / Blog Writing":
    "Build SEO prompts with keywords, search intent, outline, heading structure, FAQs, meta title, meta description, internal link suggestions, and natural keyword placement.",
  "Resume / Cover Letter":
    "Act as an Elite Corporate Recruiter. Build resume and career prompts with ATS requirements, experience level, target role, skills, achievements, impact metrics, keywords, formatting, recruiter-friendly wording, role alignment, and clarity for hiring managers.",
  "Business Idea":
    "Act as a McKinsey Strategy Consultant. Build business prompts with target market, customer problem, offer, USP, validation, competitors, pricing, business model, go-to-market plan, risks, assumptions, and next actions.",
  "Marketing / Ads":
    "Act as a Direct-Response Growth Marketer. Build marketing prompts with audience, offer, USP, platform, tone, hooks, ad variants, CTA, funnel stage, conversion psychology, proof points, compliance, and testing constraints.",
  "Study / Learning":
    "Act as a Cognitive Learning Expert. Build learning prompts with current level, goals, curriculum, schedule, examples, practice tasks, checkpoints, quizzes, spaced repetition, active recall, resources, and feedback loops.",
  "Job Interview Preparation":
    "Build interview prompts with role target, seniority, topics, mock interview flow, practical questions, model answers, scoring rubric, and improvement plan.",
  "Email Writing":
    "Build email prompts with recipient, context, objective, tone, subject lines, body structure, constraints, CTA, follow-up, and concise variants.",
  "YouTube Script":
    "Act as a Creative Director and Script Supervisor. Build YouTube script prompts with hook, audience, title ideas, intro, chapter flow, retention pattern, examples, CTA, description, visual notes, and pacing notes.",
  "Freelancing Proposal":
    "Build proposal prompts with client pain point, project understanding, relevant skills, approach, timeline placeholders, portfolio placeholders, questions, and strong CTA.",
  "Custom Prompt":
    "Act as a Master Prompt Engineer. Build flexible prompts with expert role, goal, context, constraints, process, expected output, quality bar, reusable placeholders, and practical optimization tips."
};

export function getCategoryTemplate(category: string) {
  if (category in categoryTemplates) return categoryTemplates[category as SupportedCategoryName];
  return categoryTemplates["Custom Prompt"];
}
