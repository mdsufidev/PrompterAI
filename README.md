# PrompterAI

PrompterAI is a modern AI-powered prompt generator built to help users create clear, structured, and copy-ready prompts for different tasks. Users can choose a category, add their requirements, select optional settings, and generate a polished prompt through secure server-side AI generation.

The main purpose of PrompterAI is to make prompt writing easier for students, developers, creators, marketers, freelancers, and professionals.

## ✨ Key Features

- AI-powered prompt generation
- Google Gemini as the primary AI provider
- Groq fallback support for better reliability
- Secure server-side prompt generation using API Route Handlers
- Zod-based request validation
- Best-effort in-memory rate limiting
- Multiple prompt categories such as coding, design, image, video, SEO, resume, marketing, freelancing, and more
- Copy, edit, save, regenerate, and download generated prompts
- Local prompt history and saved prompts
- Dark mode support
- Mobile responsive user interface
- Beginner-friendly prompt structure

## 🎯 Use Cases

PrompterAI can be used for:

- Coding prompts
- Debugging prompts
- Website and UI design prompts
- Image generation prompts
- Video generation prompts
- SEO content prompts
- Resume and cover letter prompts
- Marketing copy prompts
- Freelancing proposal prompts
- Blog and article writing prompts
- Social media content prompts
- Interview preparation prompts
- Business and productivity prompts

## 🛠️ Technology Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Google Gemini API
- Groq SDK
- Zod

## 📁 Project Structure

```bash
PrompterAI/
├── app/
│   ├── api/
│   │   └── generate-prompt/
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
│   └── ai/
├── public/
├── .env.example
├── package.json
└── README.md
```

> The structure may change as the project grows.

## ⚙️ Installation

Clone the repository:

```bash
git clone https://github.com/mdsufidev/PrompterAI.git
cd PrompterAI
```

Install dependencies:

```bash
npm install
```

Install AI-related dependencies if they are not already installed:

```bash
npm install @google/genai groq-sdk zod
```

## 🔐 Environment Variables

Create a `.env.local` file in the project root. Do not commit this file.

```env
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile

NEXT_PUBLIC_APP_NAME=PrompterAI
```

`.env.example` should be used only as a safe template. Real API keys must be added only in `.env.local` or your hosting provider environment settings.

## ▶️ Run Locally

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## 🚀 Deployment

PrompterAI can be deployed on Vercel.

1. Import the repository into Vercel.
2. Open Project Settings.
3. Add the required environment variables.
4. Redeploy the project after adding or changing environment variables.

## 🔒 Security Notes

- API keys are used only on the server side.
- Do not create `NEXT_PUBLIC_GEMINI_API_KEY` or `NEXT_PUBLIC_GROQ_API_KEY`.
- Do not store API keys in localStorage.
- User input is validated before AI provider calls.
- Generated output should be rendered as text, not unsafe HTML.
- Rate limiting helps reduce abuse.

## 🔁 AI Fallback Behavior

PrompterAI tries Gemini first. If Gemini fails due to a temporary issue such as timeout, network failure, rate limit, or server error, Groq is used as a fallback.

If only the Groq API key is configured, the app can still generate prompts using Groq. If no provider key is configured, the frontend should show a friendly temporary-unavailable message.

## 🧩 Troubleshooting

| Problem | Solution |
|---|---|
| Prompt generation is temporarily unavailable | Check API keys in `.env.local` or Vercel settings |
| HTTP 429 error | Wait for cooldown and try again |
| Empty AI output | Regenerate with clearer instructions |
| Build error after dependency changes | Delete `.next`, run `npm install`, then `npm run build` |
| Vercel env changes not applying | Redeploy the project |

## 🔮 Future Improvements

- User authentication
- Save prompts to account
- Prompt sharing system
- Prompt templates library
- Advanced prompt customization
- Multi-language support
- SEO-friendly prompt pages
- Prompt rating system
- Admin dashboard

## 👨‍💻 Author

**Muhammad Sufiyan**  
Java Developer | Web & Software Engineer

- GitHub: [mdsufidev](https://github.com/mdsufidev)
- LinkedIn: [mdsufidev](https://www.linkedin.com/in/mdsufidev/)
- Portfolio: [muhammadsufiyan.filewalatool.com](https://muhammadsufiyan.filewalatool.com/)

## ⭐ Support

If you like this project, consider giving it a star on GitHub.

## 📄 License

This project is available for learning, portfolio, and development purposes.
