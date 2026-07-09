import { generateWithGemini } from "@/lib/ai/gemini";
import { generateWithGroq } from "@/lib/ai/groq";
import { AppError, isAppError, isTemporaryProviderError, redactProviderError, type AIProviderResult, type GeneratePromptInput } from "@/lib/ai/providers";

const TIMEOUT_MS = 30_000;

export interface GeneratePromptProviderResult extends AIProviderResult {
  fallbackUsed: boolean;
}

export async function generatePromptWithProviders(input: GeneratePromptInput): Promise<GeneratePromptProviderResult> {
  if (input.preferredProvider === "groq") {
    return generateGroqThenGemini(input);
  }

  return generateGeminiThenGroq(input);
}

async function generateGeminiThenGroq(input: GeneratePromptInput): Promise<GeneratePromptProviderResult> {
  const geminiError = await tryGemini(input);
  if (!geminiError.error) {
    return { ...geminiError.result, fallbackUsed: false };
  }

  const canFallback = geminiError.shouldFallback || (geminiError.error.code === "CONFIGURATION_ERROR" && Boolean(process.env.GROQ_API_KEY));
  if (!canFallback) {
    throw normalizeFinalError(geminiError.error);
  }

  try {
    const groq = await withTimeout((signal) => generateWithGroq(input, signal));
    return { ...groq, fallbackUsed: true };
  } catch (error) {
    console.error("PrompterAI AI fallback failed", {
      gemini: redactProviderError(geminiError.error),
      groq: redactProviderError(error)
    });
    throw normalizeFinalError(error);
  }
}

async function generateGroqThenGemini(input: GeneratePromptInput): Promise<GeneratePromptProviderResult> {
  try {
    const groq = await withTimeout((signal) => generateWithGroq(input, signal));
    return { ...groq, fallbackUsed: false };
  } catch (groqError) {
    const cleanGroqError = isAppError(groqError) ? groqError : new AppError("AI_SERVICE_UNAVAILABLE", "Groq failed.", 503, isTemporaryProviderError(groqError));
    const canFallbackToGemini = cleanGroqError.temporary || cleanGroqError.code === "CONFIGURATION_ERROR";

    if (!canFallbackToGemini) {
      throw normalizeFinalError(cleanGroqError);
    }

    try {
      const geminiError = await tryGemini(input);
      if (!geminiError.error) {
        return { ...geminiError.result, fallbackUsed: true };
      }

      console.error("PrompterAI Groq primary and Gemini fallback failed", {
        groq: redactProviderError(cleanGroqError),
        gemini: redactProviderError(geminiError.error)
      });
      throw normalizeFinalError(geminiError.error);
    } catch (geminiError) {
      console.error("PrompterAI Gemini fallback after Groq failed", {
        groq: redactProviderError(cleanGroqError),
        gemini: redactProviderError(geminiError)
      });
      throw normalizeFinalError(geminiError);
    }
  }
}

async function tryGemini(input: GeneratePromptInput): Promise<
  | { result: AIProviderResult; error?: never; shouldFallback?: never }
  | { error: AppError; result?: never; shouldFallback: boolean }
> {
  let lastError: AppError | undefined;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = await withTimeout((signal) => generateWithGemini(input, signal));
      return { result };
    } catch (error) {
      const cleanError = isAppError(error) ? error : new AppError("AI_SERVICE_UNAVAILABLE", "Gemini failed.", 503, isTemporaryProviderError(error));
      lastError = cleanError;
      if (!cleanError.temporary || attempt === 1) break;
    }
  }

  return {
    error: lastError ?? new AppError("AI_SERVICE_UNAVAILABLE", "Gemini failed.", 503, true),
    shouldFallback: Boolean(lastError?.temporary)
  };
}

async function withTimeout<T>(callback: (signal: AbortSignal) => Promise<T>) {
  const controller = new AbortController();
  const timeout = windowlessSetTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    return await callback(controller.signal);
  } finally {
    clearTimeout(timeout);
  }
}

function windowlessSetTimeout(callback: () => void, ms: number) {
  return setTimeout(callback, ms);
}

function normalizeFinalError(error: unknown) {
  if (isAppError(error)) {
    if (error.code === "AI_RESPONSE_EMPTY") return error;
    if (error.code === "CONFIGURATION_ERROR") {
      return new AppError("CONFIGURATION_ERROR", "Prompt generation is not configured.", 503, false);
    }
  }

  return new AppError("AI_SERVICE_UNAVAILABLE", "Prompt generation is temporarily unavailable. Please try again.", 503, true);
}
