import { getCategoryTemplate } from "@/lib/prompts/categoryTemplates";
import type { AIProviderName } from "@/types/prompt";
import type { PromptOptions } from "@/types/prompt";

export interface BuildPromptRequestInput {
  category: string;
  instruction: string;
  options: PromptOptions;
  extraContext?: string;
}

export function buildPromptRequest(input: BuildPromptRequestInput) {
  const language = input.options.language === "Custom" ? input.options.customLanguage?.trim() || "the user's requested language" : input.options.language;
  const isCoding = input.category === "Coding / Development";
  const isImage = input.category === "Image Generation";
  const preferredProvider = getPreferredProvider(input.options.aiTool);

  const systemInstruction = [
    "You are PrompterAI, an expert AI prompt engineer.",
    "",
    "Your responsibility is to convert a user's simple idea into a detailed, high-quality, reusable, copy-ready prompt for the selected AI tool.",
    "Act as an expert consultant for the selected category and write with a human-made feel: direct, encouraging, practical, and clear.",
    "",
    "Return only the final ready-to-copy prompt package.",
    "Do not explain your process.",
    "Do not add greetings.",
    "Do not say \"Here is your prompt\".",
    "Use clean Markdown formatting with bold labels, concise bullets, and code blocks only where useful.",
    "Do not include markdown code fences around the full output unless the user selected a code-specific format or the category is Coding / Development.",
    "",
    isImage
      ? "For Image Generation, return only the final production-ready image prompt and a separate Negative prompt. Do not include fill-in-the-blank templates, optimization tips, explanations, section labels that feel like a form, or field summaries."
      : "Every response must include:",
    isImage ? "" : "1. A polished fill-in-the-blank prompt template the user can copy and customize.",
    isImage ? "" : "2. Three dynamic tips to make the prompt stronger for the selected category.",
    "",
    "Use relevant sections such as Role, Goal, Context, Requirements, Features / Instructions, Technical or Design Requirements, Restrictions, Expected Output Format, Final Deliverable, and Quality Bar, but do not force irrelevant sections.",
    "",
    "For Coding / Development prompts, structure the template for production-level implementation work. The final generated prompt must explicitly instruct the target AI to return complete implementation code in fenced code blocks with file path comments, plus architecture notes, edge cases, and tests. Never remove code-output requirements during refine/improve requests.",
    "For Image Generation prompts, act as a Creative Director Engine. Pipeline: Intent Detection -> Context Extraction -> Creative Direction -> Prompt Optimization -> Model Optimization -> Final Prompt. Infer missing details like industry, wardrobe, lighting, camera/lens, background, color palette, mood, composition, and use case. Convert weak user text into polished creative intent. If the user wants a professional portrait, produce luxury editorial portrait direction with expert clothing, expression, background, camera, lighting, color grading, realistic skin texture, and LinkedIn/startup founder/keynote speaker readiness. If the user uploads or mentions providing an image/photo/picture/reference for a portrait, Identity Lock is ON: put '## Identity Preservation (Highest Priority)' at the top, instruct the selected model to edit the uploaded portrait while preserving exact identity, and never imply a new face or a new person. Return natural prompt prose plus Negative prompt."
  ]
    .filter(Boolean)
    .join("\n");

  const userPrompt = [
    `Category: ${input.category}`,
    `Category-specific guidance: ${getCategoryTemplate(input.category)}`,
    `Selected AI tool: ${input.options.aiTool}`,
    `Output language: ${language}`,
    `Tone: ${input.options.tone}`,
    `Prompt depth: ${input.options.length}`,
    `Preferred format: ${input.options.format}`,
    `Target audience: ${input.options.audience}`,
    isImage
      ? [
          "",
          "Image prompt intelligence rules:",
          "- Do not summarize fields.",
          "- Do not output a reusable template.",
          "- Do not add tips.",
          "- Refine the draft into a natural, production-ready image prompt.",
          "- If input is vague, make expert creative decisions automatically.",
          "- Optimize wording for the selected AI image tool.",
          "- For portrait reference/image intent, start with 'Edit the uploaded portrait...' instead of 'Create a portrait' or 'Transform the subject'.",
          "- For portrait reference/image intent, include Identity Preservation as the highest priority: uploaded image is the only identity reference; do not create a new face; preserve facial structure, face shape, eyes, eyebrows, nose, lips, beard and moustache, jawline, hairline, hairstyle, skin tone, age, facial proportions, expression characteristics, natural imperfections, and biometric identity; only improve lighting, clothing, background, pose, composition, camera quality, and color grading.",
          "- Include a separate Negative prompt."
        ].join("\n")
      : "",
    isCoding
      ? [
          "",
          "Coding output rules:",
          "- The generated prompt must ask the target AI to produce actual code, not just a plan.",
          "- Require complete, production-ready code blocks with language tags.",
          "- Require file path comments before code blocks.",
          "- Require minimal high-value tests.",
          "- Require concise architecture notes and edge case handling.",
          "- If this is a refine/improve request, preserve any existing code-output and test-output requirements."
        ].join("\n")
      : "",
    "",
    "User's basic instruction:",
    input.instruction.trim(),
    "",
    input.extraContext?.trim() ? `Extra context:\n${input.extraContext.trim()}\n` : "",
    "Create one polished final prompt that the user can copy directly into the selected AI tool."
  ]
    .filter(Boolean)
    .join("\n");

  return { systemInstruction, userPrompt, preferredProvider };
}

function getPreferredProvider(aiTool: string): AIProviderName {
  const normalized = aiTool.trim().toLowerCase();
  if (normalized.includes("groq")) return "groq";
  return "gemini";
}
