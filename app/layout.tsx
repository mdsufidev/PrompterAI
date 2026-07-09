import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import AppShell from "@/components/AppShell";
import { ToastProvider } from "@/components/Toast";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  metadataBase: new URL("https://promptai.app"),
  applicationName: "PromptAI",
  title: {
    default: "PromptAI - AI Prompt Generator and Prompt Engineering Tool",
    template: "%s | PromptAI"
  },
  description:
    "PromptAI, also known as PrompterAI, is an AI Prompt Generator and prompt engineering tool for ChatGPT, Gemini, Claude, Midjourney, coding, marketing, SEO, resumes, and image prompts.",
  keywords: [
    "AI Prompt Generator",
    "PromptAI",
    "PrompterAI",
    "Best Midjourney Prompts",
    "Prompt Engineering Tool",
    "ChatGPT prompt generator",
    "AI image prompt generator",
    "SEO prompt generator",
    "coding prompt generator",
    "marketing prompt generator"
  ],
  authors: [{ name: "PromptAI" }],
  creator: "PromptAI",
  publisher: "PromptAI",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  openGraph: {
    type: "website",
    siteName: "PromptAI",
    title: "PromptAI - AI Prompt Generator and Prompt Engineering Tool",
    description:
      "Generate structured prompts for ChatGPT, Gemini, Claude, Midjourney, coding, marketing, SEO, resumes, and AI image tools.",
    images: [
      {
        url: "/prompterai-logo.png",
        width: 850,
        height: 300,
        alt: "PromptAI AI Prompt Generator"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptAI - AI Prompt Generator",
    description: "Create copy-ready AI prompts for ChatGPT, Gemini, Claude, Midjourney, coding, marketing, SEO, and more.",
    images: ["/prompterai-logo.png"]
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png"
  }
};

const themeScript = `
(() => {
  try {
    const saved = localStorage.getItem("theme");
    const legacy = localStorage.getItem("prompterai_theme");
    const legacyTheme = legacy ? JSON.parse(legacy) : null;
    const theme = saved || legacyTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  } catch {
    const theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }
})();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <Script id="theme-script" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ToastProvider>
          <AuthProvider>
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
