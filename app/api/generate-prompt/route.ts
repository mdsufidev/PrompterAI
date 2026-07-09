import { NextResponse } from "next/server";
import { generatePromptWithProviders } from "@/lib/ai/generatePrompt";
import { AppError, isAppError, redactProviderError } from "@/lib/ai/providers";
import { buildPromptRequest } from "@/lib/prompts/buildPromptRequest";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit/memoryRateLimit";
import { generatePromptSchema } from "@/lib/validation/generatePromptSchema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 14_000;

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > MAX_BODY_BYTES) {
      return errorResponse("INVALID_REQUEST", "Request is too large.", 400);
    }

    const ip = getClientIp(request.headers);
    const rateLimit = checkRateLimit(ip);
    if (!rateLimit.allowed) {
      return errorResponse("RATE_LIMITED", "Too many generations. Please wait before trying again.", 429, rateLimit.retryAfterSeconds);
    }

    const body = await readJson(request);
    const parsed = generatePromptSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("INVALID_REQUEST", "Please check your prompt details and try again.", 400);
    }

    const promptRequest = buildPromptRequest(parsed.data);
    const result = await generatePromptWithProviders(promptRequest);

    return NextResponse.json({
      success: true,
      prompt: result.text,
      provider: result.provider,
      model: result.model,
      fallbackUsed: result.fallbackUsed,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    if (isAppError(error)) {
      if (error.code !== "INVALID_REQUEST") {
        console.error("PrompterAI generation error", redactProviderError(error));
      }

      const message =
        error.code === "CONFIGURATION_ERROR"
          ? "Prompt generation is temporarily unavailable. Please try again in a moment."
          : error.code === "AI_RESPONSE_EMPTY"
            ? "Prompt generation returned an empty result. Please try again."
            : "Prompt generation is temporarily unavailable. Please try again.";

      return errorResponse(error.code, message, error.status);
    }

    console.error("PrompterAI unexpected generation error", redactProviderError(error));
    return errorResponse("AI_SERVICE_UNAVAILABLE", "Prompt generation is temporarily unavailable. Please try again.", 503);
  }
}

export function GET() {
  return methodNotAllowed();
}

export function PUT() {
  return methodNotAllowed();
}

export function PATCH() {
  return methodNotAllowed();
}

export function DELETE() {
  return methodNotAllowed();
}

async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new AppError("INVALID_REQUEST", "Invalid JSON body.", 400, false);
  }
}

function methodNotAllowed() {
  return errorResponse("INVALID_REQUEST", "Only POST requests are supported.", 405);
}

function errorResponse(code: AppError["code"], message: string, status: number, retryAfterSeconds?: number) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(retryAfterSeconds ? { retryAfterSeconds } : {})
      }
    },
    { status, headers: retryAfterSeconds ? { "Retry-After": String(retryAfterSeconds) } : undefined }
  );
}
