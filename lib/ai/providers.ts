import type { AIProviderName } from "@/types/prompt";

export type AIErrorCode = "INVALID_REQUEST" | "RATE_LIMITED" | "AI_SERVICE_UNAVAILABLE" | "AI_RESPONSE_EMPTY" | "CONFIGURATION_ERROR";

export interface AIProviderResult {
  text: string;
  provider: AIProviderName;
  model: string;
}

export interface GeneratePromptInput {
  systemInstruction: string;
  userPrompt: string;
  preferredProvider?: AIProviderName;
}

export class AppError extends Error {
  code: AIErrorCode;
  status: number;
  temporary: boolean;

  constructor(code: AIErrorCode, message: string, status = 500, temporary = false) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.temporary = temporary;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function isTemporaryProviderError(error: unknown) {
  if (error instanceof AppError) return error.temporary;

  const candidate = error as { status?: number; code?: string; name?: string; message?: string };
  const status = Number(candidate?.status);
  if ([429, 500, 502, 503, 504].includes(status)) return true;
  if (candidate?.name === "AbortError" || candidate?.code === "ABORT_ERR") return true;

  const message = String(candidate?.message ?? "").toLowerCase();
  return ["timeout", "timed out", "network", "fetch failed", "temporarily unavailable", "econnreset", "enotfound", "etimedout"].some((item) => message.includes(item));
}

export function cleanProviderError(error: unknown, fallbackCode: AIErrorCode = "AI_SERVICE_UNAVAILABLE") {
  if (isAppError(error)) return error;
  const status = Number((error as { status?: number })?.status);
  if (status === 429) return new AppError("RATE_LIMITED", "The AI provider is rate limited.", 503, true);
  if ([500, 502, 503, 504].includes(status)) return new AppError(fallbackCode, "The AI provider is temporarily unavailable.", 503, true);
  if (isTemporaryProviderError(error)) return new AppError(fallbackCode, "The AI provider request failed temporarily.", 503, true);
  return new AppError(fallbackCode, "The AI provider request failed.", 503, false);
}

export function redactProviderError(error: unknown) {
  const candidate = error as { name?: string; status?: number; code?: string };
  return {
    name: candidate?.name ?? "UnknownError",
    status: candidate?.status,
    code: candidate?.code
  };
}
