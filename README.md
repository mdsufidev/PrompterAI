# PrompterAI

PrompterAI is a browser-first Next.js App Router prompt generator. Users choose a category, add basic instructions and optional settings, then receive a polished copy-ready prompt generated through secure server-side Route Handlers.

## Features

- Google Gemini primary generation with Groq automatic fallback
- Secure `/api/generate-prompt` Route Handler with Zod validation
- Best-effort in-memory rate limiting: 10 generations per IP per 10 minutes
- Prompt categories for coding, design, image, video, SEO, resume, marketing, freelancing, and more
- Copy, edit, save, regenerate, and download generated prompts
- Local prompt history, saved prompts, selected options, and dark mode preference
- Mobile responsive UI with dark mode compatibility

## Technology Stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- `@google/genai`
- `groq-sdk`
- `zod`

## Installation

```bash
npm install
```

Install the AI dependencies if they are not already present:

```bash
npm install @google/genai groq-sdk zod
```

## Environment Variables

Create `.env.local` in the project root. Do not commit this file.

```env
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
```

`.env.example` is included as a safe template. Paste real keys only into `.env.local` or your Vercel project settings.

## API Keys

Create a Gemini API key from Google AI Studio:

1. Open `https://aistudio.google.com/apikey`.
2. Create or select a Google Cloud project if prompted.
3. Generate an API key.
4. Paste it into `GEMINI_API_KEY`.

Create a Groq API key:

1. Open `https://console.groq.com/keys`.
2. Sign in and create an API key.
3. Paste it into `GROQ_API_KEY`.

## Run Locally

```bash
npm run dev
npm run build
npm run start
```

## Vercel Deployment

1. Import the repository into Vercel.
2. Open Project Settings, then Environment Variables.
3. Add `GEMINI_API_KEY`, `GEMINI_MODEL`, `GROQ_API_KEY`, `GROQ_MODEL`, and `NEXT_PUBLIC_APP_NAME`.
4. Redeploy after changing environment variables.

## Security Rules

- API keys are read only in server-side Route Handlers and `lib/ai/*`.
- Do not create `NEXT_PUBLIC_GEMINI_API_KEY` or `NEXT_PUBLIC_GROQ_API_KEY`.
- Do not store API keys in localStorage.
- Generated output is rendered as text, not unsafe HTML.
- Requests are validated with Zod and size-limited before provider calls.

## Fallback Behavior

`/api/generate-prompt` tries Gemini first with `store: false` and stateless input. Gemini is retried once only for temporary failures such as timeout, network failure, rate limit, or HTTP 5xx. If Gemini still fails temporarily, Groq is used automatically. Invalid user input does not trigger fallback.

If only `GROQ_API_KEY` is configured, PrompterAI can still generate through Groq fallback. If neither provider is configured, the frontend shows a friendly temporary-unavailable message.

## Troubleshooting

- `Prompt generation is temporarily unavailable`: check that provider keys are set in `.env.local` or Vercel.
- HTTP 429: wait for the cooldown shown in the UI.
- Empty AI output: regenerate with clearer instructions.
- Build errors after dependency changes: delete `.next`, run `npm install`, then `npm run build`.
- Vercel env changes not applying: redeploy the project.
