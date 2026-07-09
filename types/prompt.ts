export type PromptCategoryId =
  | "coding"
  | "design"
  | "image"
  | "video"
  | "content"
  | "social"
  | "seo"
  | "resume"
  | "business"
  | "marketing"
  | "study"
  | "interview"
  | "email"
  | "youtube"
  | "freelance"
  | "custom";

export interface Category {
  id: PromptCategoryId;
  name: string;
  description: string;
  icon: string;
  placeholder: string;
  sample: string;
}

export interface PromptOptions {
  aiTool: string;
  language: string;
  tone: string;
  length: string;
  format: string;
  audience: string;
  customLanguage?: string;
}

export type AIProviderName = "gemini" | "groq";

export interface PromptInput {
  category: PromptCategoryId;
  instruction: string;
  options: PromptOptions;
  extraContext: string;
}

export interface PromptRecord {
  id: string;
  title: string;
  category: PromptCategoryId;
  categoryName: string;
  prompt?: string;
  generatedPrompt: string;
  instruction: string;
  provider: AIProviderName;
  model: string;
  createdAt: string;
}

export interface GeneratePromptApiResponse {
  success: true;
  prompt: string;
  provider: AIProviderName;
  model: string;
  fallbackUsed: boolean;
  generatedAt: string;
}

export interface GeneratePromptApiError {
  success: false;
  error: {
    code: "INVALID_REQUEST" | "RATE_LIMITED" | "AI_SERVICE_UNAVAILABLE" | "AI_RESPONSE_EMPTY" | "CONFIGURATION_ERROR";
    message: string;
    retryAfterSeconds?: number;
  };
}
