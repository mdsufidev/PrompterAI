import Groq from "groq-sdk";
import { AppError, cleanProviderError, type AIProviderResult, type GeneratePromptInput } from "@/lib/ai/providers";

const DEFAULT_MODEL = "llama-3.3-70b-versatile";

export async function generateWithGroq(input: GeneratePromptInput, signal?: AbortSignal): Promise<AIProviderResult> {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;

  if (!apiKey) {
    throw new AppError("CONFIGURATION_ERROR", "Groq API key is not configured.", 503, false);
  }

  try {
    const client = new Groq({ apiKey });
    const response = await client.chat.completions.create(
      {
        model,
        temperature: 0.55,
        top_p: 0.9,
        max_completion_tokens: 4096,
        messages: [
          { role: "system", content: input.systemInstruction },
          { role: "user", content: input.userPrompt }
        ]
      },
      { signal }
    );

    const text = response.choices[0]?.message?.content?.trim() ?? "";
    if (!text) {
      throw new AppError("AI_RESPONSE_EMPTY", "Groq returned an empty response.", 503, false);
    }

    return { text, provider: "groq", model };
  } catch (error) {
    throw cleanProviderError(error);
  }
}
