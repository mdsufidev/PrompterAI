import { z } from "zod";
import { supportedCategoryNames } from "@/lib/prompts/categoryTemplates";

export const generatePromptSchema = z.object({
  category: z
    .string()
    .trim()
    .min(1, "Category is required.")
    .max(80, "Category must be 80 characters or fewer.")
    .refine((value) => supportedCategoryNames.includes(value as (typeof supportedCategoryNames)[number]), "Unsupported category."),
  instruction: z.string().trim().min(10, "Instruction must be at least 10 characters.").max(5000, "Instruction must be 5000 characters or fewer."),
  options: z
    .object({
      aiTool: z.string().trim().max(60).default("ChatGPT"),
      language: z.string().trim().max(40).default("English"),
      tone: z.string().trim().max(40).default("Professional"),
      length: z.string().trim().max(40).default("Detailed"),
      format: z.string().trim().max(40).default("Markdown"),
      audience: z.string().trim().max(60).default("General audience"),
      customLanguage: z.string().trim().max(40).optional()
    })
    .default({
      aiTool: "ChatGPT",
      language: "English",
      tone: "Professional",
      length: "Detailed",
      format: "Markdown",
      audience: "General audience"
    }),
  extraContext: z.string().trim().max(5000, "Extra context must be 5000 characters or fewer.").optional().default("")
});

export type GeneratePromptRequestBody = z.infer<typeof generatePromptSchema>;
