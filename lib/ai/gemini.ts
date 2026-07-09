import { GoogleGenAI } from "@google/genai";
import { AppError, cleanProviderError, type AIProviderResult, type GeneratePromptInput } from "@/lib/ai/providers";

const DEFAULT_MODEL = "gemini-3.5-flash";

export async function generateWithGemini(input: GeneratePromptInput, signal?: AbortSignal): Promise<AIProviderResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  if (!apiKey) {
    throw new AppError("CONFIGURATION_ERROR", "Gemini API key is not configured.", 503, false);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.interactions.create(
      {
        model,
        input: input.userPrompt,
        system_instruction: input.systemInstruction,
        store: false,
        stream: false,
        generation_config: {
          temperature: 0.55,
          top_p: 0.9,
          max_output_tokens: 2400
        }
      },
      { signal }
    );

    const text = extractGeminiText(response).trim();
    if (!text) {
      throw new AppError("AI_RESPONSE_EMPTY", "Gemini returned an empty response.", 503, false);
    }

    return { text, provider: "gemini", model };
  } catch (error) {
    throw cleanProviderError(error);
  }
}

function extractGeminiText(response: unknown) {
  const interaction = response as {
    output_text?: string;
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
  };

  if (interaction.output_text) return interaction.output_text;

  const modelStep = interaction.steps?.findLast?.((step) => step.type === "model_output");
  return modelStep?.content?.map((item) => (item.type === "text" ? item.text ?? "" : "")).join("\n") ?? "";
}
