import { getCategory } from "@/lib/categories";
import type { PromptInput, PromptOptions } from "@/types/prompt";

const roleMap: Record<string, string> = {
  coding: "senior full-stack developer and software architect",
  design: "senior product designer and UX strategist",
  image: "expert visual director and image prompt engineer",
  video: "creative director and video prompt engineer",
  content: "senior content strategist and editor",
  social: "social media strategist and conversion copywriter",
  seo: "SEO content strategist and search intent analyst",
  resume: "ATS resume writer and career coach",
  business: "startup strategist and business analyst",
  marketing: "performance marketer and ads copywriter",
  study: "expert tutor and learning designer",
  interview: "technical recruiter and interview coach",
  email: "professional email copywriter",
  youtube: "YouTube scriptwriter and audience retention strategist",
  freelance: "freelance proposal strategist",
  custom: "expert prompt engineer"
};

function optionLines(options: PromptOptions) {
  const language = options.language === "Custom" ? options.customLanguage || "the requested custom language" : options.language;
  return [
    `- AI tool: ${options.aiTool}`,
    `- Output language: ${language}`,
    `- Tone: ${options.tone}`,
    `- Depth: ${options.length}`,
    `- Output format: ${options.format}`,
    `- Target audience: ${options.audience}`
  ].join("\n");
}

function base({ category, instruction, options, extraContext }: PromptInput, sections: string[]) {
  const selected = getCategory(category);
  const context = extraContext.trim() || "No extra context provided. Infer sensible defaults and clearly state practical assumptions.";
  return [
    `You are an expert ${roleMap[category] ?? roleMap.custom}.`,
    "",
    `Category: ${selected.name}`,
    "",
    "Task:",
    instruction.trim(),
    "",
    "Context:",
    context,
    "",
    "Response Settings:",
    optionLines(options),
    "",
    ...sections,
    "",
    "Quality Rules:",
    "- Make the result actionable, accurate, specific, and ready to use.",
    "- Avoid vague statements, filler, and unnecessary follow-up questions.",
    "- Use clear headings and practical examples where useful.",
    "- If information is missing, make reasonable assumptions and label them briefly.",
    "",
    "Final Deliverable:",
    "Provide the complete final result only, formatted exactly as requested."
  ].join("\n");
}

const builders: Record<string, (input: PromptInput) => string> = {
  coding: (input) =>
    base(input, [
      "Requirements:",
      "- Define the required stack, architecture, and major implementation steps.",
      "- Include functional requirements, UI requirements, state management, validation, accessibility, and responsive behavior.",
      "- Provide a clear folder structure and explain the purpose of important files.",
      "- Include complete working code where appropriate, with TypeScript-friendly patterns.",
      "- Add error handling, loading states, empty states, and edge cases.",
      "- Avoid unnecessary dependencies and mention any required packages explicitly.",
      "- Include testing or manual verification steps."
    ]),
  design: (input) =>
    base(input, [
      "Design Brief:",
      "- Define the product goal, primary users, key screens, and main user flows.",
      "- Specify layout, spacing, typography, color system, icon usage, responsive behavior, and interaction states.",
      "- Include accessibility requirements, empty states, validation states, and mobile-first adjustments.",
      "- Describe component hierarchy and reusable design patterns.",
      "- Ensure the design feels premium, practical, and easy to scan."
    ]),
  image: (input) =>
    base(input, [
      "Image Prompt Structure:",
      "- Subject: describe the main subject with precise visual details.",
      "- Composition: framing, camera angle, lens feel, depth, and visual hierarchy.",
      "- Lighting: light source, contrast, shadows, highlights, and atmosphere.",
      "- Mood: emotion, style, pacing, and artistic direction.",
      "- Background: environment, props, texture, and spatial details.",
      "- Color grading: palette, contrast, saturation, and finish.",
      "- Quality details: realism level, resolution cues, material detail, and polish.",
      "- Negative prompt: list unwanted artifacts, distortions, text errors, low-quality elements, and style conflicts."
    ]),
  video: (input) =>
    base(input, [
      "Video Direction:",
      "- Break the concept into timed scenes or shots.",
      "- Include camera movement, transitions, lighting, environment, subject action, and pacing.",
      "- Specify mood, sound direction, captions, aspect ratio, and platform fit.",
      "- Include a clean final generation prompt and a negative prompt for visual issues."
    ]),
  content: (input) =>
    base(input, [
      "Writing Instructions:",
      "- Create a strong hook, clear structure, useful details, and a memorable ending.",
      "- Match the requested tone and audience without sounding generic.",
      "- Include examples, analogies, or frameworks where they improve clarity.",
      "- Optimize for readability with concise sections and clean transitions."
    ]),
  social: (input) =>
    base(input, [
      "Social Post Requirements:",
      "- Create scroll-stopping hooks and platform-ready copy.",
      "- Include caption, post structure, CTA, hashtags, and variation ideas.",
      "- Adapt phrasing for the selected audience and platform.",
      "- Keep the message clear, shareable, and conversion-aware."
    ]),
  seo: (input) =>
    base(input, [
      "SEO Requirements:",
      "- Identify search intent, primary keyword, secondary keywords, and content angle.",
      "- Provide title options, meta description, outline, headings, FAQs, and internal linking ideas.",
      "- Include reader value, topical coverage, and practical examples.",
      "- Avoid keyword stuffing and keep the content natural."
    ]),
  resume: (input) =>
    base(input, [
      "Resume Requirements:",
      "- Create an ATS-friendly structure with clean headings and measurable impact.",
      "- Include professional summary, skills, projects, experience or fresher positioning, education, and certifications where relevant.",
      "- Use strong action verbs and quantified achievements where possible.",
      "- Keep formatting clean, recruiter-friendly, and suitable for one or two pages as appropriate."
    ]),
  business: (input) =>
    base(input, [
      "Business Analysis:",
      "- Explain the target customer, pain point, value proposition, competitors, pricing, and business model.",
      "- Include MVP scope, launch plan, growth channels, risks, validation tests, and success metrics.",
      "- Make recommendations realistic for a small team or solo founder."
    ]),
  marketing: (input) =>
    base(input, [
      "Marketing Requirements:",
      "- Define target audience, offer, USP, objection handling, and CTA.",
      "- Create multiple ad or campaign variations.",
      "- Include platform considerations, character limits where useful, and A/B testing ideas.",
      "- Make the copy persuasive, specific, and benefit-led."
    ]),
  study: (input) =>
    base(input, [
      "Learning Plan:",
      "- Explain the topic in simple terms before going deeper.",
      "- Create a structured roadmap, daily practice tasks, examples, quizzes, and revision checkpoints.",
      "- Include beginner mistakes, practical projects, and progress milestones."
    ]),
  interview: (input) =>
    base(input, [
      "Interview Prep:",
      "- Create role-specific questions, model answers, coding or practical rounds, and behavioral questions.",
      "- Include evaluation criteria, common mistakes, and a focused preparation plan.",
      "- Add mock interview flow and concise answer frameworks."
    ]),
  email: (input) =>
    base(input, [
      "Email Requirements:",
      "- Create a clear subject line and polished email body.",
      "- Match the relationship, intent, urgency, and desired outcome.",
      "- Include concise CTA, professional closing, and optional alternate versions.",
      "- Avoid overexplaining and keep the message easy to respond to."
    ]),
  youtube: (input) =>
    base(input, [
      "YouTube Script Requirements:",
      "- Create a strong hook, intro, chapter flow, main script, pattern interrupts, CTA, and outro.",
      "- Include title ideas, description, thumbnail text, and retention notes.",
      "- Keep the pacing natural and useful for spoken delivery."
    ]),
  freelance: (input) =>
    base(input, [
      "Proposal Requirements:",
      "- Open with client-specific understanding, not a generic greeting.",
      "- Include relevant experience, solution approach, deliverables, timeline, questions, and CTA.",
      "- Make the proposal concise, credible, and easy for the client to accept.",
      "- Avoid exaggerated claims and vague promises."
    ]),
  custom: (input) =>
    base(input, [
      "Requirements:",
      "- Convert the task into a complete, high-quality prompt.",
      "- Include role, objective, context, constraints, output format, quality criteria, and final deliverable.",
      "- Make the prompt reusable and easy to adapt."
    ])
};

export function generatePrompt(input: PromptInput) {
  return (builders[input.category] ?? builders.custom)(input);
}
