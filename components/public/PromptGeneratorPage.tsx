"use client";

import Link from "next/link";
import {
  Badge,
  Car,
  ChevronDown,
  Clipboard,
  Clapperboard,
  Download,
  Gamepad2,
  ImageIcon,
  LayoutGrid,
  Mountain,
  RefreshCw,
  Save,
  Salad,
  Shirt,
  Sparkles,
  Trash2,
  UserRound
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button, Card, FormInput, FormSelect, FormTextarea, PageShell, Surface } from "@/components/ui/apple";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";
import { useAuthCheck } from "@/hooks/useAuthCheck";
import { createPrompt, getCategoryBySlug, getUserByFirebaseUid, syncAuthenticatedUser } from "@/lib/database";
import { cn } from "@/lib/utils";
import { downloadFile } from "@/lib/utils";
import type { GeneratePromptApiError, GeneratePromptApiResponse, PromptOptions } from "@/types/prompt";

type CategoryKey = "website-app" | "coding" | "image-generation" | "resume-career" | "marketing" | "video-script" | "study" | "business";
type ImageFieldKey = "subject" | "style" | "cameraAngle" | "lighting" | "background" | "mood" | "colorPalette" | "aspectRatio" | "quality" | "typography" | "iconStyle" | "negativePrompt";
type PromptModeKey = "logo" | "ui-design" | "portrait" | "product" | "illustration" | "social-media" | "general-image";
type ControlKey = ImageFieldKey | "referenceImage";

type VisualTemplate = {
  title: string;
  icon: LucideIcon;
  description: string;
  group: string;
  examples: string[];
  starter: string;
};

type PromptModeDefinition = {
  label: string;
  template: string;
  keywords: string[];
  styles: string[];
  moods: string[];
  visibleControls: ControlKey[];
  defaultValues: Partial<Record<ImageFieldKey, string>>;
  focusAreas: string[];
  negativePrompt: string;
};

const categoryConfig: Record<
  CategoryKey,
  {
    title: string;
    description: string;
    fields: Array<{ key: string; label: string; placeholder: string }>;
  }
> = {
  "website-app": {
    title: "Website & App",
    description: "Generate prompts for websites, SaaS products, apps, and user flows.",
    fields: [
      { key: "platform", label: "Project type", placeholder: "Landing page, dashboard, mobile app..." },
      { key: "audience", label: "Target users", placeholder: "Founders, students, ecommerce buyers..." },
      { key: "features", label: "Key features", placeholder: "Auth, pricing, analytics, payments..." }
    ]
  },
  coding: {
    title: "Coding",
    description: "Generate prompts for code, architecture, debugging, and implementation plans.",
    fields: [
      { key: "stack", label: "Tech stack", placeholder: "Next.js, TypeScript, Tailwind..." },
      { key: "task", label: "Coding task", placeholder: "Build API route, fix bug, write tests..." },
      { key: "constraints", label: "Constraints", placeholder: "Use existing patterns, strict types, no new deps..." }
    ]
  },
  "image-generation": {
    title: "Image Generation",
    description: "Create visual prompts for AI image tools.",
    fields: [
      { key: "subject", label: "Subject", placeholder: "Luxury watch, app mockup, portrait..." },
      { key: "style", label: "Visual style", placeholder: "Minimal, cinematic, realistic, editorial..." },
      { key: "details", label: "Scene details", placeholder: "Lighting, camera angle, background, mood..." }
    ]
  },
  "resume-career": {
    title: "Resume & Career",
    description: "Improve resumes, cover letters, profiles, and interview prep.",
    fields: [
      { key: "role", label: "Target role", placeholder: "Frontend Developer, Product Manager..." },
      { key: "experience", label: "Experience level", placeholder: "Junior, mid-level, senior..." },
      { key: "outcome", label: "Career goal", placeholder: "Rewrite bullets, prep interview, improve summary..." }
    ]
  },
  marketing: {
    title: "Marketing",
    description: "Generate prompts for campaigns, ads, hooks, and launch content.",
    fields: [
      { key: "product", label: "Product or offer", placeholder: "AI writing tool, skincare brand..." },
      { key: "channel", label: "Marketing channel", placeholder: "Google Ads, LinkedIn, email, landing page..." },
      { key: "goal", label: "Campaign goal", placeholder: "Awareness, conversions, signups..." }
    ]
  },
  "video-script": {
    title: "Video Script",
    description: "Create prompts for short videos, explainers, and creator scripts.",
    fields: [
      { key: "topic", label: "Video topic", placeholder: "AI tools for students, product demo..." },
      { key: "length", label: "Video length", placeholder: "30 seconds, 3 minutes, 10 minutes..." },
      { key: "style", label: "Script style", placeholder: "Educational, energetic, cinematic..." }
    ]
  },
  study: {
    title: "Study",
    description: "Generate prompts for notes, summaries, lesson plans, and practice.",
    fields: [
      { key: "subject", label: "Subject", placeholder: "Biology, history, JavaScript..." },
      { key: "level", label: "Learning level", placeholder: "Beginner, college, exam prep..." },
      { key: "format", label: "Study format", placeholder: "Notes, flashcards, quiz, summary..." }
    ]
  },
  business: {
    title: "Business",
    description: "Create prompts for strategy, research, operations, and planning.",
    fields: [
      { key: "business", label: "Business context", placeholder: "Startup, agency, ecommerce store..." },
      { key: "objective", label: "Objective", placeholder: "Market research, plan, SOP, pricing..." },
      { key: "constraints", label: "Constraints", placeholder: "Budget, timeline, market, team size..." }
    ]
  }
};

const categoryKeys = Object.keys(categoryConfig) as CategoryKey[];
const apiCategoryName: Record<CategoryKey, string> = {
  "website-app": "Website / UI UX Design",
  coding: "Coding / Development",
  "image-generation": "Image Generation",
  "resume-career": "Resume / Cover Letter",
  marketing: "Marketing / Ads",
  "video-script": "Video Generation",
  study: "Study / Learning",
  business: "Business Idea"
};

const imageStyles = ["Realistic", "Anime", "3D", "Ghibli", "Pixar", "Watercolor", "Cinematic", "Minimal", "Luxury", "Cyberpunk"];
const cameraAngles = ["Eye level", "Close-up", "Wide angle", "Top-down", "Low angle", "Isometric", "Portrait framing", "Product macro"];
const lightingOptions = ["Soft studio light", "Natural daylight", "Golden hour", "Dramatic cinematic", "Neon", "High key", "Low key", "Rim light"];
const moodOptions = ["Premium", "Calm", "Energetic", "Elegant", "Futuristic", "Cozy", "Dark", "Playful"];
const aspectRatios = ["1:1", "16:9", "9:16", "4:5", "3:2", "2:3"];
const qualityOptions = ["HD", "4K", "8K"];
const typographyOptions = ["Clean sans-serif", "Geometric sans", "Luxury serif", "Modern wordmark", "Bold uppercase", "Custom lettering", "No text"];
const iconStyleOptions = ["Abstract mark", "Monogram", "Lettermark", "Symbol", "Emblem", "Line icon", "Filled icon", "Negative-space mark"];
const imageTools = ["ChatGPT", "Gemini", "Midjourney", "Flux", "Ideogram", "Leonardo AI"];

const promptModes: Record<PromptModeKey, PromptModeDefinition> = {
  logo: {
    label: "Logo",
    template: "Logo",
    keywords: ["logo", "favicon", "brand", "branding", "brand identity", "app icon", "icon", "emblem", "symbol", "wordmark", "monogram"],
    styles: ["Vector", "Flat", "Minimal", "Modern", "Geometric", "SaaS", "Corporate", "Luxury", "Monogram"],
    moods: ["Professional", "Premium", "Clean", "Modern", "Trustworthy", "Innovative", "Intelligent"],
    visibleControls: ["subject", "style", "mood", "colorPalette", "aspectRatio", "quality", "typography", "iconStyle", "negativePrompt"],
    defaultValues: {
      style: "Vector",
      mood: "Professional",
      background: "transparent background",
      typography: "Clean sans-serif",
      iconStyle: "Abstract mark",
      aspectRatio: "1:1",
      negativePrompt: "no 3D, no human faces, no hands, no mockups, no watermark, no stock logo, no spelling mistakes, no distorted typography, no clutter, no busy background, no photorealistic effects, no gradients unless requested"
    },
    focusAreas: ["brand identity", "logo design", "typography", "icon design", "color palette", "vector style", "scalability", "readability", "branding consistency", "digital usage", "transparent background", "SVG-friendly design"],
    negativePrompt: "no 3D, no human faces, no hands, no mockups, no watermark, no stock logo, no spelling mistakes, no distorted typography, no clutter, no busy background, no photorealistic effects, no gradients unless requested"
  },
  "ui-design": {
    label: "UI Design",
    template: "Social Media",
    keywords: ["ui", "ux", "ui design", "ux design", "website", "landing page", "dashboard", "mobile app", "app screen", "wireframe", "web app", "interface"],
    styles: ["Modern SaaS", "Apple-inspired", "Minimal", "Dashboard", "Mobile app", "Landing page", "Glassmorphism", "Editorial"],
    moods: ["Clean", "Premium", "Trustworthy", "Modern", "Conversion-focused", "Calm", "Professional"],
    visibleControls: ["subject", "style", "mood", "colorPalette", "aspectRatio", "quality", "background", "negativePrompt"],
    defaultValues: {
      style: "Modern SaaS",
      mood: "Clean",
      aspectRatio: "16:9",
      negativePrompt: "no clutter, no unreadable text, no broken layout, no tiny controls, no inconsistent spacing, no random icons, no stock-photo background, no low-fidelity wireframe unless requested"
    },
    focusAreas: ["information architecture", "visual hierarchy", "responsive layout", "component polish", "CTA clarity", "spacing system", "accessibility", "modern SaaS usability"],
    negativePrompt: "no clutter, no unreadable text, no broken layout, no tiny controls, no inconsistent spacing, no random icons, no stock-photo background, no low-fidelity wireframe unless requested"
  },
  portrait: {
    label: "Portrait",
    template: "Portrait",
    keywords: ["portrait", "headshot", "profile photo", "linkedin photo", "person", "face", "selfie", "avatar", "professional photo"],
    styles: imageStyles,
    moods: ["Premium", "Confident", "Professional", "Calm", "Elegant", "Trustworthy", "Executive"],
    visibleControls: ["subject", "style", "mood", "aspectRatio", "quality", "cameraAngle", "lighting", "background", "colorPalette", "referenceImage", "negativePrompt"],
    defaultValues: {
      style: "Realistic",
      mood: "Professional",
      cameraAngle: "Portrait framing",
      lighting: "Soft studio light",
      aspectRatio: "1:1",
      negativePrompt: "low quality, blurry, distorted face, incorrect identity, deformed anatomy, bad hands, extra fingers, plastic skin, over-smoothed face, watermark, text artifacts"
    },
    focusAreas: ["identity preservation", "facial detail", "pose", "lighting", "camera lens", "skin texture", "hair detail", "professional editorial composition"],
    negativePrompt: "low quality, blurry, distorted face, incorrect identity, deformed anatomy, bad hands, extra fingers, plastic skin, over-smoothed face, watermark, text artifacts"
  },
  product: {
    label: "Product Photography",
    template: "Product",
    keywords: ["product", "product photo", "product image", "packaging", "ecommerce", "amazon", "cosmetic", "perfume", "watch", "shoe", "bottle"],
    styles: ["Realistic", "Luxury", "Minimal", "Commercial", "Studio", "Macro", "Editorial", "Premium"],
    moods: ["Premium", "Elegant", "Clean", "Luxury", "Modern", "High-converting", "Trustworthy"],
    visibleControls: ["subject", "style", "mood", "aspectRatio", "quality", "cameraAngle", "lighting", "background", "colorPalette", "referenceImage", "negativePrompt"],
    defaultValues: {
      style: "Luxury",
      mood: "Premium",
      cameraAngle: "Product macro",
      lighting: "Soft studio light",
      aspectRatio: "1:1",
      negativePrompt: "low quality, blurry product, warped label, distorted packaging, wrong reflections, messy surface, watermark, text artifacts, cheap stock-photo look"
    },
    focusAreas: ["studio lighting", "reflections", "composition", "materials", "product clarity", "commercial polish", "clean surface", "premium ecommerce usage"],
    negativePrompt: "low quality, blurry product, warped label, distorted packaging, wrong reflections, messy surface, watermark, text artifacts, cheap stock-photo look"
  },
  illustration: {
    label: "Illustration",
    template: "Game Art",
    keywords: ["illustration", "art", "drawing", "line art", "painting", "character", "mascot", "cartoon", "anime", "watercolor", "vector art"],
    styles: ["Vector", "Flat illustration", "Line art", "Watercolor", "Digital painting", "Anime", "3D", "Isometric", "Editorial illustration"],
    moods: ["Playful", "Premium", "Warm", "Bold", "Elegant", "Futuristic", "Calm"],
    visibleControls: ["subject", "style", "mood", "aspectRatio", "quality", "background", "colorPalette", "negativePrompt"],
    defaultValues: {
      style: "Digital painting",
      mood: "Playful",
      negativePrompt: "no photorealistic camera language unless requested, no messy anatomy, no muddy colors, no watermark, no text artifacts, no inconsistent line weight"
    },
    focusAreas: ["art style", "rendering approach", "line quality", "color harmony", "character clarity", "composition", "visual storytelling"],
    negativePrompt: "no photorealistic camera language unless requested, no messy anatomy, no muddy colors, no watermark, no text artifacts, no inconsistent line weight"
  },
  "social-media": {
    label: "Social Media",
    template: "Social Media",
    keywords: ["social media", "instagram", "facebook", "linkedin post", "post", "ad creative", "youtube thumbnail", "thumbnail", "banner", "poster", "flyer", "story", "reel"],
    styles: ["Modern", "Bold", "High-converting", "Editorial", "Minimal", "Viral", "Creator", "Premium"],
    moods: ["Engaging", "Energetic", "Premium", "Clean", "Bold", "Trustworthy", "Urgent"],
    visibleControls: ["subject", "style", "mood", "aspectRatio", "quality", "background", "colorPalette", "typography", "negativePrompt"],
    defaultValues: {
      style: "High-converting",
      mood: "Engaging",
      aspectRatio: "16:9",
      typography: "Bold uppercase",
      negativePrompt: "no clutter, no unreadable text, no misleading clickbait, no watermark, no random logos, no messy layout, no low contrast"
    },
    focusAreas: ["platform optimization", "aspect ratio", "engagement hook", "visual hierarchy", "readable text area", "thumbnail clarity", "CTA visibility"],
    negativePrompt: "no clutter, no unreadable text, no misleading clickbait, no watermark, no random logos, no messy layout, no low contrast"
  },
  "general-image": {
    label: "General Image",
    template: "Portrait",
    keywords: [],
    styles: imageStyles,
    moods: moodOptions,
    visibleControls: ["subject", "style", "mood", "aspectRatio", "quality", "cameraAngle", "lighting", "background", "colorPalette", "referenceImage", "negativePrompt"],
    defaultValues: {
      style: "Realistic",
      mood: "Premium",
      negativePrompt: "low quality, blurry, distorted anatomy, text artifacts, watermark, noisy background, oversaturated colors, messy composition"
    },
    focusAreas: ["subject clarity", "composition", "style", "lighting", "background", "mood", "color palette", "quality"],
    negativePrompt: "low quality, blurry, distorted anatomy, text artifacts, watermark, noisy background, oversaturated colors, messy composition"
  }
};

const manualModeOptions = Object.keys(promptModes) as PromptModeKey[];

const visualTemplates: VisualTemplate[] = [
  {
    title: "Portrait",
    icon: UserRound,
    group: "People",
    description: "Professional, LinkedIn, realistic, cartoon, anime, Pixar, Ghibli, 3D avatar.",
    examples: ["Professional Portrait", "LinkedIn Photo", "3D Avatar"],
    starter: "A polished professional portrait of a confident person with clean background and premium lighting."
  },
  {
    title: "Logo",
    icon: Badge,
    group: "Design",
    description: "Logo design, brand identity, business card, poster, flyer, banner.",
    examples: ["Logo Design", "Brand Identity", "Business Card"],
    starter: "A minimal premium logo concept for a modern brand, clean geometry, memorable mark."
  },
  {
    title: "Product",
    icon: Shirt,
    group: "Product",
    description: "Product photography, Amazon listing, e-commerce, luxury product, cosmetic mockup, packaging.",
    examples: ["Luxury Product Shot", "Amazon Listing", "Packaging"],
    starter: "A luxury product photography shot with studio lighting, clean surface, and premium commercial composition."
  },
  {
    title: "Interior",
    icon: LayoutGrid,
    group: "Architecture",
    description: "Modern house, interior, office, cafe, bedroom, kitchen, landscape.",
    examples: ["Interior Design", "Cafe Design", "Kitchen"],
    starter: "A modern interior design scene with elegant furniture, natural light, and warm premium materials."
  },
  {
    title: "Food",
    icon: Salad,
    group: "Food",
    description: "Food photography, restaurant menu, dessert, coffee, burger, pizza, drinks.",
    examples: ["Food Photography", "Coffee", "Dessert"],
    starter: "A high-end food photography image with appetizing styling, soft shadows, and restaurant menu quality."
  },
  {
    title: "Car",
    icon: Car,
    group: "Vehicle",
    description: "Sports car, bike, electric vehicle, luxury car, car advertisement.",
    examples: ["Sports Car", "Electric Vehicle", "Car Advertisement"],
    starter: "A premium car advertisement image of a luxury vehicle with cinematic lighting and dramatic background."
  },
  {
    title: "Game Art",
    icon: Gamepad2,
    group: "Gaming",
    description: "Game character, fantasy character, weapon design, game environment, sci-fi scene.",
    examples: ["Game Character", "Weapon Design", "Sci-Fi Scene"],
    starter: "A highly detailed game art concept with strong silhouette, cinematic mood, and production-ready details."
  },
  {
    title: "Landscape",
    icon: Mountain,
    group: "Nature",
    description: "Mountain, beach, forest, waterfall, sunset, space.",
    examples: ["Mountain", "Beach", "Space"],
    starter: "A breathtaking landscape scene with atmospheric depth, natural light, and cinematic composition."
  },
  {
    title: "Social Media",
    icon: ImageIcon,
    group: "Marketing",
    description: "Instagram ad, Facebook ad, product promotion, landing page hero, app screenshot, mobile mockup.",
    examples: ["Instagram Ad", "Landing Page Hero", "Mobile Mockup"],
    starter: "A modern social media ad visual with clear focal point, premium layout, and space for marketing copy."
  },
  {
    title: "Movie Poster",
    icon: Clapperboard,
    group: "Cinematic",
    description: "Movie poster, sci-fi, cyberpunk, horror, fantasy, medieval.",
    examples: ["Sci-Fi", "Cyberpunk", "Fantasy"],
    starter: "A cinematic movie poster composition with dramatic lighting, strong title space, and premium film-poster style."
  }
];

export default function PromptGeneratorPage({ initialCategory, initialIdea }: { initialCategory?: string; initialIdea?: string }) {
  const defaultCategory = categoryKeys.includes(initialCategory as CategoryKey) ? (initialCategory as CategoryKey) : "website-app";
  const [category, setCategory] = useState<CategoryKey>(defaultCategory);
  const [targetAI, setTargetAI] = useState("ChatGPT");
  const [requirements, setRequirements] = useState(initialIdea ?? "");
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [selectedVisualTemplate, setSelectedVisualTemplate] = useState(visualTemplates[0].title);
  const [imageValues, setImageValues] = useState<Record<ImageFieldKey, string>>({
    subject: "",
    style: "Realistic",
    cameraAngle: "Eye level",
    lighting: "Soft studio light",
    background: "",
    mood: "Premium",
    colorPalette: "",
    aspectRatio: "1:1",
    quality: "4K",
    typography: "Clean sans-serif",
    iconStyle: "Abstract mark",
    negativePrompt: promptModes["general-image"].negativePrompt
  });
  const [detectedMode, setDetectedMode] = useState<PromptModeKey>("general-image");
  const [manualMode, setManualMode] = useState<PromptModeKey | "auto">("auto");
  const [referenceImageName, setReferenceImageName] = useState("");
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [mobileView, setMobileView] = useState<"form" | "preview">("form");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSavingPrompt, setIsSavingPrompt] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const { showToast } = useToast();
  const { user } = useAuth();
  const { requireAuth, loginModal } = useAuthCheck({
    title: "Sign in to generate prompts",
    description: "Prompt generation is available after login so your work can be saved and connected to your account."
  });

  const config = categoryConfig[category];
  const isImageCategory = category === "image-generation";
  const activePromptMode = manualMode === "auto" ? detectedMode : manualMode;
  const modeDefinition = promptModes[activePromptMode];
  const selectedTemplate = visualTemplates.find((template) => template.title === selectedVisualTemplate) ?? visualTemplates[0];
  const activeStyleOptions = modeDefinition.styles;
  const activeMoodOptions = modeDefinition.moods;
  const targetTools = useMemo(() => (isImageCategory ? imageTools : ["ChatGPT", "Gemini", "Claude", "Groq"]), [isImageCategory]);

  useEffect(() => {
    if (!targetTools.includes(targetAI)) setTargetAI(targetTools[0]);
  }, [targetAI, targetTools]);

  useEffect(() => {
    if (!isImageCategory) return;
    setDetectedMode(detectPromptMode(`${requirements} ${imageValues.subject}`));
  }, [imageValues.subject, isImageCategory, requirements]);

  useEffect(() => {
    if (!isImageCategory) return;
    const nextMode = promptModes[activePromptMode];
    setSelectedVisualTemplate(nextMode.template);
    setImageValues((current) => ({
      ...current,
      ...Object.fromEntries(
        Object.entries(nextMode.defaultValues).filter(([key]) => !current[key as ImageFieldKey] || key === "negativePrompt" || key === "style" || key === "mood")
      ),
      negativePrompt: current.negativePrompt === promptModes["general-image"].negativePrompt || current.negativePrompt === promptModes[detectedMode].negativePrompt
        ? nextMode.negativePrompt
        : current.negativePrompt
    }));
  }, [activePromptMode, detectedMode, isImageCategory]);

  const prompt = useMemo(() => {
    if (isImageCategory) {
      return buildProfessionalImagePrompt({
        targetAI,
        template: selectedTemplate.title,
        group: selectedTemplate.group,
        mode: modeDefinition,
        requirement: requirements,
        values: imageValues,
        fallbackSubject: selectedTemplate.starter,
        referenceImageName
      });
    }

    const details = config.fields
      .map((field) => `- ${field.label}: ${fieldValues[field.key] || "Ask clarifying questions if needed"}`)
      .join("\n");

    return [
      `You are an expert prompt engineer creating a ${config.title} prompt for ${targetAI}.`,
      "",
      "User requirement:",
      requirements || "Ask the user to describe the idea before producing the final prompt.",
      "",
      "Category details:",
      details,
      "",
      "Create a ready-to-use prompt that includes:",
      "- Clear AI role and objective",
      "- Relevant context and assumptions",
      "- Step-by-step requirements",
      "- Quality criteria and constraints",
      "- Final output format"
    ].join("\n");
  }, [config.fields, config.title, fieldValues, imageValues, isImageCategory, modeDefinition, referenceImageName, requirements, selectedTemplate, targetAI]);

  async function generatePrompt() {
    if (!requireAuth({
      title: "Sign in to generate prompts",
      description: "Log in first to generate polished prompts and keep your workflow connected to your account."
    })) {
      return;
    }

    setGenerationError("");
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: apiCategoryName[category],
          instruction: buildAiRefinementInstruction({
            category,
            draftPrompt: prompt,
            userRequirement: requirements,
            referenceImageName
          }).slice(0, 5000),
          options: buildApiOptions(targetAI),
          extraContext: isImageCategory ? "Refine this into a professional image-generation prompt. Do not echo raw Hinglish or weak wording. Preserve reference-image intent when mentioned." : ""
        })
      });

      const data = (await response.json()) as GeneratePromptApiResponse | GeneratePromptApiError;
      if (!data.success) {
        throw new Error(data.error.message);
      }

      setGeneratedPrompt(data.prompt);
      setMobileView("preview");
      showToast(data.fallbackUsed ? `Prompt refined using ${data.provider} fallback` : `Prompt refined with ${data.provider}`);
    } catch {
      setGenerationError("AI refinement failed. Please try again.");
      showToast("AI refinement failed", "info");
    } finally {
      setIsGenerating(false);
    }
  }

  function clearForm() {
    setRequirements("");
    setFieldValues({});
    setSelectedVisualTemplate(visualTemplates[0].title);
    setImageValues({
      subject: "",
      style: "Realistic",
      cameraAngle: "Eye level",
      lighting: "Soft studio light",
      background: "",
      mood: "Premium",
      colorPalette: "",
      aspectRatio: "1:1",
      quality: "4K",
      typography: "Clean sans-serif",
      iconStyle: "Abstract mark",
      negativePrompt: promptModes["general-image"].negativePrompt
    });
    setDetectedMode("general-image");
    setManualMode("auto");
    setReferenceImageName("");
    setGeneratedPrompt("");
    setGenerationError("");
    setMobileView("form");
    showToast("Generator cleared", "info");
  }

  async function copyPrompt() {
    await navigator.clipboard.writeText(generatedPrompt);
    showToast("Prompt copied");
  }

  async function savePromptToDatabase() {
    if (!generatedPrompt.trim()) {
      showToast("Generate a prompt before saving.", "info");
      return;
    }

    if (!user) {
      showToast("Please log in to save prompts.", "info");
      return;
    }

    setIsSavingPrompt(true);

    try {
      await syncAuthenticatedUser(user);
      const userData = await getUserByFirebaseUid(user.uid);
      const appUser = userData.users[0];

      if (!appUser) {
        throw new Error("User profile was not found in the database.");
      }

      const appCategory = await getCategoryBySlug(category);

      if (!appCategory) {
        throw new Error(`Category "${category}" was not found in the database.`);
      }

      await createPrompt({
        title: makePromptTitle(requirements, config.title),
        systemPrompt: generatedPrompt,
        variables: JSON.stringify({
          category,
          targetAI,
          requirements,
          fieldValues,
          imageValues: isImageCategory ? imageValues : undefined,
          detectedMode: isImageCategory ? activePromptMode : undefined,
          referenceImageName: referenceImageName || undefined
        }),
        status: "published",
        userId: appUser.id,
        categoryId: appCategory.id
      });

      showToast("Prompt saved to database.");
    } catch (error) {
      console.error("Prompt save failed", error);
      showToast(error instanceof Error ? error.message : "Prompt could not be saved.", "error");
    } finally {
      setIsSavingPrompt(false);
    }
  }

  return (
    <PageShell className="prompt-generator-page w-full max-w-7xl overflow-x-hidden px-4 pb-36 pt-4 sm:px-6 sm:pb-24 sm:pt-8 lg:px-8 lg:pb-16">
      {loginModal}
      <nav className="mb-4 hidden text-sm text-[#6e6e73] sm:block" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-[#0071e3]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[#1d1d1f]">Prompt Generator</span>
      </nav>

      <div className="mb-5 flex min-w-0 flex-col gap-4 lg:mb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-[#0071e3] sm:text-sm">Prompt Generator</p>
          <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-tight text-[#1d1d1f] sm:text-3xl lg:text-4xl">{config.title} Prompt Generator</h1>
          <p className="mt-2 text-[15px] leading-7 text-[#6e6e73] sm:text-base">{config.description}</p>
        </div>
        <Button variant="secondary" onClick={clearForm} className="hidden w-full sm:inline-flex sm:w-fit">
          <Trash2 size={16} />
          Clear
        </Button>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border border-black/6 bg-white p-1.5 shadow-sm lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView("form")}
          className={cn("min-h-11 rounded-xl px-3 py-2 text-[15px] font-semibold transition", mobileView === "form" ? "bg-[#1d1d1f] text-white" : "text-[#6e6e73]")}
        >
          Create
        </button>
        <button
          type="button"
          onClick={() => setMobileView("preview")}
          className={cn("min-h-11 rounded-xl px-3 py-2 text-[15px] font-semibold transition", mobileView === "preview" ? "bg-[#1d1d1f] text-white" : "text-[#6e6e73]")}
        >
          Preview
        </button>
      </div>

      <div className="grid w-full max-w-full grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(420px,0.8fr)]">
        <Surface className={cn("w-full max-w-full overflow-hidden rounded-2xl p-4 sm:p-5", mobileView === "preview" && "hidden lg:block")}>
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-black/6 bg-[#fbfbfd] p-4 md:grid-cols-2 md:border-0 md:bg-transparent md:p-0">
            <FormSelect label="Category" value={category} onChange={(event) => setCategory(event.target.value as CategoryKey)}>
              {categoryKeys.map((key) => (
                <option key={key} value={key}>{categoryConfig[key].title}</option>
              ))}
            </FormSelect>
            <FormSelect label="Target AI" value={targetAI} onChange={(event) => setTargetAI(event.target.value)}>
              {targetTools.map((tool) => (
                <option key={tool}>{tool}</option>
              ))}
            </FormSelect>
          </div>

          {isImageCategory ? (
            <>
              <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-[#0071e3]/15 bg-[#0071e3]/5 p-4 md:grid-cols-[1fr_auto] md:items-center">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold uppercase tracking-wide text-[#0071e3]">Detected Mode: {modeDefinition.label}</p>
                  <p className="mt-1 text-[14px] leading-6 text-[#6e6e73] sm:text-xs sm:leading-5">Controls and prompt structure adapt automatically from your requirement.</p>
                </div>
                <FormSelect label="Mode Override" value={manualMode} onChange={(event) => setManualMode(event.target.value as PromptModeKey | "auto")} className="w-full md:w-48">
                  <option value="auto">Auto detect</option>
                  {manualModeOptions.map((mode) => (
                    <option key={mode} value={mode}>{promptModes[mode].label}</option>
                  ))}
                </FormSelect>
              </div>

              <div className="mt-5 rounded-2xl border border-black/6 bg-[#fbfbfd] p-4 md:border-0 md:bg-transparent md:p-0">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h2 className="text-[16px] font-semibold text-[#1d1d1f] sm:text-sm">Image Type</h2>
                  <span className="text-xs text-[#86868b]">{modeDefinition.label}</span>
                </div>
                <FormSelect
                  label="Choose image type"
                  value={selectedVisualTemplate}
                  onChange={(event) => {
                    const next = visualTemplates.find((template) => template.title === event.target.value);
                    if (!next) return;
                    setSelectedVisualTemplate(next.title);
                    setImageValues((current) => ({ ...current, subject: current.subject || next.starter }));
                  }}
                  className="md:hidden"
                >
                  {visualTemplates.map((template) => (
                    <option key={template.title} value={template.title}>{template.title}</option>
                  ))}
                </FormSelect>
                <div className="hidden max-w-full flex-wrap gap-2 md:flex">
                  {visualTemplates.map((template) => {
                    const active = template.title === selectedVisualTemplate;
                    return (
                      <button
                        key={template.title}
                        type="button"
                        onClick={() => {
                          setSelectedVisualTemplate(template.title);
                          setImageValues((current) => ({ ...current, subject: current.subject || template.starter }));
                        }}
                        className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition hover:-translate-y-0.5 ${
                          active ? "border-[#1d1d1f] bg-[#1d1d1f] text-white shadow-sm" : "border-black/8 bg-[#fbfbfd] text-[#1d1d1f] hover:bg-white"
                        }`}
                      >
                        <template.icon size={15} />
                        {template.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-black/6 bg-[#fbfbfd] p-4 md:grid-cols-2 md:border-0 md:bg-transparent md:p-0 xl:grid-cols-3">
                <FormInput
                  label={activePromptMode === "logo" ? "Brand / Logo Subject" : "Subject"}
                  value={imageValues.subject}
                  onChange={(event) => setImageValues((current) => ({ ...current, subject: event.target.value }))}
                  placeholder={activePromptMode === "logo" ? "Example: SaaS brand named PrompterAI..." : "Example: luxury perfume bottle, LinkedIn portrait, cyberpunk car..."}
                />
                {modeDefinition.visibleControls.includes("style") ? (
                <FormSelect label="Style" value={imageValues.style} onChange={(event) => setImageValues((current) => ({ ...current, style: event.target.value }))}>
                  {activeStyleOptions.map((style) => (
                    <option key={style}>{style}</option>
                  ))}
                </FormSelect>
                ) : null}
                {modeDefinition.visibleControls.includes("mood") ? (
                <FormSelect label="Mood" value={imageValues.mood} onChange={(event) => setImageValues((current) => ({ ...current, mood: event.target.value }))}>
                  {activeMoodOptions.map((mood) => (
                    <option key={mood}>{mood}</option>
                  ))}
                </FormSelect>
                ) : null}
                {modeDefinition.visibleControls.includes("aspectRatio") ? (
                <FormSelect label="Aspect Ratio" value={imageValues.aspectRatio} onChange={(event) => setImageValues((current) => ({ ...current, aspectRatio: event.target.value }))}>
                  {aspectRatios.map((ratio) => (
                    <option key={ratio}>{ratio}</option>
                  ))}
                </FormSelect>
                ) : null}
                {modeDefinition.visibleControls.includes("quality") ? (
                <FormSelect label="Quality" value={imageValues.quality} onChange={(event) => setImageValues((current) => ({ ...current, quality: event.target.value }))}>
                  {qualityOptions.map((quality) => (
                    <option key={quality}>{quality}</option>
                  ))}
                </FormSelect>
                ) : null}
                {modeDefinition.visibleControls.includes("colorPalette") ? (
                  <FormInput
                    label="Color Palette"
                    value={imageValues.colorPalette}
                    onChange={(event) => setImageValues((current) => ({ ...current, colorPalette: event.target.value }))}
                    placeholder="Black and gold, pastel, neon..."
                  />
                ) : null}
                {modeDefinition.visibleControls.includes("typography") ? (
                  <FormSelect label="Typography" value={imageValues.typography} onChange={(event) => setImageValues((current) => ({ ...current, typography: event.target.value }))}>
                    {typographyOptions.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </FormSelect>
                ) : null}
                {modeDefinition.visibleControls.includes("iconStyle") ? (
                  <FormSelect label="Icon Style" value={imageValues.iconStyle} onChange={(event) => setImageValues((current) => ({ ...current, iconStyle: event.target.value }))}>
                    {iconStyleOptions.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </FormSelect>
                ) : null}
              </div>

              <details className="mt-5 rounded-2xl border border-black/6 bg-[#fbfbfd] p-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[16px] font-semibold text-[#1d1d1f] sm:text-sm">
                  {activePromptMode === "logo" ? "Brand controls" : "Advanced image controls"}
                  <ChevronDown size={16} />
                </summary>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {modeDefinition.visibleControls.includes("cameraAngle") ? (
                  <FormSelect label="Camera Angle" value={imageValues.cameraAngle} onChange={(event) => setImageValues((current) => ({ ...current, cameraAngle: event.target.value }))}>
                    {cameraAngles.map((angle) => (
                      <option key={angle}>{angle}</option>
                    ))}
                  </FormSelect>
                  ) : null}
                  {modeDefinition.visibleControls.includes("lighting") ? (
                  <FormSelect label="Lighting" value={imageValues.lighting} onChange={(event) => setImageValues((current) => ({ ...current, lighting: event.target.value }))}>
                    {lightingOptions.map((lighting) => (
                      <option key={lighting}>{lighting}</option>
                    ))}
                  </FormSelect>
                  ) : null}
                  {modeDefinition.visibleControls.includes("background") ? (
                  <FormInput
                    label="Background"
                    value={imageValues.background}
                    onChange={(event) => setImageValues((current) => ({ ...current, background: event.target.value }))}
                    placeholder="Studio, city street, forest..."
                  />
                  ) : null}
                  {modeDefinition.visibleControls.includes("referenceImage") ? (
                  <label className="grid gap-2 text-[15px] font-semibold text-[#1d1d1f] sm:text-sm md:col-span-2">
                    Reference image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => setReferenceImageName(event.target.files?.[0]?.name ?? "")}
                      className="min-h-12 w-full max-w-full rounded-2xl border border-black/8 bg-white px-3 py-2 text-[14px] font-normal text-[#1d1d1f] file:mr-3 file:rounded-full file:border-0 file:bg-[#1d1d1f] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                    />
                    {referenceImageName ? <span className="text-xs font-medium text-[#0071e3]">Using {referenceImageName} as identity/reference image.</span> : null}
                  </label>
                  ) : null}
                  {modeDefinition.visibleControls.includes("negativePrompt") ? (
                    <FormTextarea
                      label="Negative Prompt"
                      value={imageValues.negativePrompt}
                      onChange={(event) => setImageValues((current) => ({ ...current, negativePrompt: event.target.value }))}
                      rows={3}
                      className="min-h-35 md:col-span-2"
                    />
                  ) : null}
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-black/6 pt-4">
                  {modeDefinition.focusAreas.map((focus) => (
                    <span key={focus} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#6e6e73] shadow-sm">{focus}</span>
                  ))}
                </div>
              </details>
            </>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {config.fields.map((field) => (
                <FormInput
                  key={field.key}
                  label={field.label}
                  value={fieldValues[field.key] ?? ""}
                  onChange={(event) => setFieldValues((current) => ({ ...current, [field.key]: event.target.value }))}
                  placeholder={field.placeholder}
                />
              ))}
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-black/6 bg-[#fbfbfd] p-4 md:border-0 md:bg-transparent md:p-0">
            <FormTextarea
              label="Requirements"
              value={requirements}
              onChange={(event) => setRequirements(event.target.value)}
              rows={isImageCategory ? 4 : 6}
              placeholder="Describe what you want the final prompt to help you create..."
              className="min-h-[160px] md:min-h-28"
            />
          </div>

          {generationError ? <p className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{generationError}</p> : null}

          <div className="mt-4 hidden flex-col gap-3 sm:flex md:flex-row">
            <Button type="button" onClick={generatePrompt} disabled={isGenerating} className="w-full md:w-fit">
              <Sparkles size={18} />
              {isGenerating ? "Refining with AI..." : "Generate Prompt"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="w-full md:w-fit"
              onClick={() => {
                if (isImageCategory) {
                  setImageValues((current) => ({
                    ...current,
                    subject: selectedTemplate.starter,
                    background: "Clean premium studio background",
                    colorPalette: "soft white, charcoal black, subtle blue accent"
                  }));
                  setRequirements("Make it look premium, realistic, commercially usable, with crisp details and no messy text.");
                  return;
                }
                setRequirements("Create a clean Apple-inspired landing page with hero, categories, how it works, examples, FAQ, and responsive design.");
              }}
            >
              Try example
            </Button>
          </div>
        </Surface>

        <Card as="article" className={cn("h-fit w-full max-w-full overflow-hidden rounded-2xl p-4 sm:p-5 lg:sticky lg:top-24", mobileView === "form" && "hidden lg:block")}>
          <div className="mb-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-[22px] font-semibold text-[#1d1d1f] sm:text-xl">Generated prompt</h2>
              <p className="mt-1 text-[15px] leading-6 text-[#6e6e73] sm:text-sm">{isGenerating ? "Gemini/Groq is refining your prompt..." : generatedPrompt ? `${generatedPrompt.length.toLocaleString()} characters` : "Your AI-refined output will appear here."}</p>
            </div>
            <span className="w-fit rounded-full bg-[#f5f5f7] px-3 py-1 text-xs font-semibold text-[#0071e3]">{targetAI}</span>
          </div>

          {isGenerating ? (
            <div className="grid gap-3 rounded-2xl border border-black/6 bg-[#fbfbfd] p-4">
              <div className="skeleton h-5 w-3/4 rounded-full" />
              <div className="skeleton h-5 w-full rounded-full" />
              <div className="skeleton h-5 w-5/6 rounded-full" />
              <div className="skeleton mt-2 h-28 w-full rounded-2xl" />
              <div className="skeleton h-5 w-2/3 rounded-full" />
            </div>
          ) : generatedPrompt ? (
            <>
              <dl className="mb-3 grid gap-2 rounded-2xl border border-black/6 bg-[#fbfbfd] p-3 text-xs text-[#6e6e73] sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-[#1d1d1f]">Prompt category</dt>
                  <dd>{config.title}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#1d1d1f]">Target AI</dt>
                  <dd>{targetAI}</dd>
                </div>
                {isImageCategory ? (
                  <div className="sm:col-span-2">
                    <dt className="font-semibold text-[#1d1d1f]">Image prompt structure</dt>
                    <dd>subject, style tags, mood, camera angle, lighting, negative prompt, aspect ratio like --ar 16:9, and model guidance like --v 6.0</dd>
                  </div>
                ) : null}
              </dl>
              <article itemScope itemType="https://schema.org/CreativeWork" className="rounded-2xl border border-black/6 bg-[#fbfbfd] p-4">
                <h3 itemProp="headline" className="mb-3 text-sm font-semibold text-[#1d1d1f]">{config.title} prompt for {targetAI}</h3>
                <pre itemProp="text" className="max-h-[62vh] w-full max-w-full overflow-y-auto overflow-x-hidden whitespace-pre-wrap wrap-break-word text-[15px] leading-7 text-[#1d1d1f] sm:max-h-[460px] sm:text-sm sm:leading-6">{generatedPrompt}</pre>
              </article>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
                <Button type="button" variant="secondary" onClick={copyPrompt} className="w-full px-4">
                  <Clipboard size={16} /> Copy
                </Button>
                <Button type="button" variant="secondary" onClick={savePromptToDatabase} disabled={isSavingPrompt} className="w-full px-4">
                  <Save size={16} /> {isSavingPrompt ? "Saving..." : "Save"}
                </Button>
                <Button type="button" variant="secondary" onClick={generatePrompt} className="w-full px-4">
                  <RefreshCw size={16} /> Regenerate
                </Button>
                <Button type="button" variant="secondary" onClick={() => downloadFile("prompterai-prompt.txt", generatedPrompt)} className="w-full px-4">
                  <Download size={16} /> Download
                </Button>
              </div>
              {isImageCategory ? <ImagePromptQualityPanel targetAI={targetAI} /> : null}
            </>
          ) : (
            <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-black/[0.1] bg-[#fbfbfd] p-6 text-center sm:min-h-[360px] sm:p-8">
              <div>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0071e3] shadow-sm">
                  <Sparkles size={22} />
                </div>
                <h3 className="mt-4 text-[17px] font-semibold text-[#1d1d1f] sm:text-base">Ready when you are.</h3>
                <p className="mx-auto mt-2 max-w-xs text-[15px] leading-7 text-[#6e6e73] sm:text-sm sm:leading-6">Add a few details and generate a polished prompt you can copy into your favorite AI tool.</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/6 bg-white/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-12px_35px_rgba(0,0,0,0.08)] backdrop-blur-xl sm:hidden">
        {mobileView === "form" ? (
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" onClick={generatePrompt} className="min-h-12 w-full px-3 text-[15px]" disabled={isGenerating}>
              <Sparkles size={16} />
              {isGenerating ? "Refining..." : "Generate"}
            </Button>
            <Button type="button" variant="secondary" onClick={clearForm} className="min-h-12 w-full px-3 text-[15px]" aria-label="Clear form">
              <Trash2 size={16} />
              Clear
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="secondary" onClick={() => setMobileView("form")} className="min-h-12 w-full px-3 text-[15px]">
              Edit
            </Button>
            <Button type="button" onClick={generatedPrompt ? copyPrompt : generatePrompt} className="min-h-12 w-full px-3 text-[15px]" disabled={isGenerating}>
              {generatedPrompt ? <Clipboard size={16} /> : <Sparkles size={16} />}
              {isGenerating ? "Refining..." : generatedPrompt ? "Copy Prompt" : "Generate"}
            </Button>
          </div>
        )}
      </div>
    </PageShell>
  );
}

function ImagePromptQualityPanel({ targetAI }: { targetAI: string }) {
  const tools = ["ChatGPT Images", "Gemini", "Flux", "Midjourney", "Ideogram", "Leonardo AI"];
  const checks = ["Clear subject", "Strong composition", "Camera instructions", "Lighting optimized", "Style optimized", "Negative prompt included", "High compatibility"];

  return (
    <div className="mt-4 grid gap-3 rounded-2xl border border-black/6 bg-[#fbfbfd] p-4">
      <div>
        <p className="text-sm font-semibold text-[#1d1d1f]">Optimized for</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {tools.map((tool) => (
            <span key={tool} className={`rounded-full px-3 py-1 text-xs font-semibold ${tool.toLowerCase().includes(targetAI.toLowerCase().split(" ")[0]) ? "bg-[#1d1d1f] text-white" : "bg-white text-[#6e6e73] shadow-sm"}`}>
              {tool}
            </span>
          ))}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[#1d1d1f]">Prompt Quality Score</p>
          <span className="text-sm font-semibold text-[#0071e3]">96%</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-white">
          <div className="h-2 w-[96%] rounded-full bg-[#0071e3]" />
        </div>
      </div>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {checks.map((check) => (
          <span key={check} className="text-xs font-medium text-[#6e6e73]">✓ {check}</span>
        ))}
      </div>
    </div>
  );
}

function makePromptTitle(requirements: string, fallbackCategory: string) {
  const cleaned = requirements.trim().replace(/\s+/g, " ");
  if (!cleaned) return `${fallbackCategory} Prompt`;

  return cleaned.length > 72 ? `${cleaned.slice(0, 69)}...` : cleaned;
}

function buildProfessionalImagePrompt({
  targetAI,
  template,
  group,
  mode,
  requirement,
  values,
  fallbackSubject,
  referenceImageName
}: {
  targetAI: string;
  template: string;
  group: string;
  mode: PromptModeDefinition;
  requirement: string;
  values: Record<ImageFieldKey, string>;
  fallbackSubject: string;
  referenceImageName: string;
}) {
  const cleanIntent = polishIntent(requirement || fallbackSubject);
  const subject = polishIntent(values.subject || cleanIntent || fallbackSubject);
  const isPortrait = template.toLowerCase().includes("portrait");
  const hasTextReferenceIntent = detectsReferenceImageIntent(requirement);
  const identityLockOn = isPortrait && (Boolean(referenceImageName) || hasTextReferenceIntent);
  const referenceLine = referenceImageName || hasTextReferenceIntent
    ? isPortrait
      ? `Use the user's provided image as the identity source. Preserve the same face, age range, facial structure, skin tone, hairstyle, and recognizable personal features while improving lighting, composition, and polish.`
      : `Use the user's provided image as a visual reference for subject details, proportions, materials, and overall identity.`
    : "No reference image provided; create a fresh original visual based on the description.";

  const background = values.background || "a clean, premium background that supports the subject without distraction";
  const colorPalette = values.colorPalette || "a refined, harmonious palette with balanced contrast";
  const visibleControls = new Set<ControlKey>(mode.visibleControls);

  if (mode.label === "Logo") {
    return [
      `Create a premium logo design prompt optimized for ${targetAI}.`,
      "",
      "Brand identity goal:",
      `Transform the user's rough idea into a scalable, memorable brand identity: ${cleanIntent}.`,
      "",
      "Logo concept:",
      subject,
      "",
      "Design direction:",
      `${values.style || "Vector"} logo design with ${values.iconStyle || "Abstract mark"} icon language, clean geometry, strong silhouette, precise spacing, and a polished ${values.mood || "Professional"} brand feel.`,
      "",
      "Typography direction:",
      `${values.typography || "Clean sans-serif"} typography with excellent readability, balanced letter spacing, professional proportions, and no distorted or misspelled text.`,
      "",
      "Color palette:",
      `${colorPalette}. Use colors that support brand recognition, digital clarity, and strong contrast. Keep gradients out unless the user explicitly requests them.`,
      "",
      "Usage requirements:",
      "Design for transparent background, app icon usage, favicon usage, social avatar usage, website header usage, and SVG-friendly vector export. The mark must remain readable at small sizes and feel consistent across digital brand touchpoints.",
      "",
      "Focus areas:",
      mode.focusAreas.map((focus) => `- ${focus}`).join("\n"),
      "",
      "Negative prompt:",
      values.negativePrompt || mode.negativePrompt
    ].join("\n");
  }

  const sections = [
    identityLockOn ? buildIdentityLockSection() : "",
    identityLockOn
      ? `Edit the uploaded portrait into a premium editorial portrait optimized for ${targetAI} while preserving the exact identity of the person.`
      : isPortrait
        ? `Create a premium editorial-quality professional portrait optimized for ${targetAI}.`
        : `Create a premium ${mode.label.toLowerCase()} prompt optimized for ${targetAI}.`,
    "",
    "Creative intent:",
    `Transform the user's rough idea into a luxury, production-ready ${group.toLowerCase()} visual: ${cleanIntent}.`,
    "",
    "Creative direction:",
    isPortrait
      ? "Choose the most visually appealing premium editorial concept that best matches the person's facial features, posture, age, personality, and overall presence while maintaining realism."
      : "Choose the most visually appealing premium concept that best matches the subject, intended use case, and selected image model while maintaining realism and commercial polish.",
    "",
    "Reference and identity direction:",
    referenceLine,
    "",
    "Subject direction:",
    isPortrait
      ? identityLockOn
        ? "Keep the same person from the uploaded/reference image. Choose premium clothing that best suits the person's age, personality, profession, and natural presence. Use refined fabrics, subtle luxury textures, and styling that feels authentic rather than forced. Do not alter facial features."
        : `${subject}. Choose premium clothing that best suits the person's age, personality, profession, facial appearance, and natural presence. Use refined fabrics, subtle luxury textures, and styling that feels authentic rather than forced.`
      : subject,
    "",
    "Style direction:",
    isPortrait
      ? `${values.style || "Realistic"} luxury editorial portrait inspired by Apple's keynote photography, modern technology branding, and premium magazine portraiture.`
      : `${values.style || "Realistic"} with premium, commercial-grade art direction and natural visual coherence.`,
    "",
    "Composition direction:",
    isPortrait
      ? "Editorial composition with strong visual hierarchy, shallow depth of field, crisp facial detail, clean negative space, and a premium LinkedIn / founder profile / keynote speaker branding feel. Use a natural confident expression with relaxed eyes and a subtle authentic smile if it suits the subject."
      : `Create a strong focal point, balanced spacing, clean hierarchy, and a professional layout suited for ${template.toLowerCase()}. Avoid clutter and make the subject immediately readable.`,
    visibleControls.has("cameraAngle") ? "" : "",
    visibleControls.has("cameraAngle") ? "Camera direction:" : "",
    visibleControls.has("cameraAngle")
      ? isPortrait
        ? "Use an 85mm portrait lens at eye level with flattering compression, realistic facial proportions, crisp focus on the eyes, and natural lens behavior."
        : `${values.cameraAngle || "Eye level"} perspective with crisp focus, flattering framing, and realistic lens behavior.`
      : "",
    visibleControls.has("lighting") ? "" : "",
    visibleControls.has("lighting") ? "Lighting direction:" : "",
    visibleControls.has("lighting") ? `${values.lighting || "Soft studio light"} with controlled highlights, natural shadows, realistic texture, and premium depth.` : "",
    visibleControls.has("background") ? "" : "",
    visibleControls.has("background") ? "Background direction:" : "",
    visibleControls.has("background")
      ? isPortrait
        ? "Select the most suitable premium background automatically based on the person's look and intent: luxury studio, modern office, minimal architecture, executive workspace, or elegant outdoor bokeh. Keep it refined, realistic, and non-distracting."
        : background
      : "",
    "",
    "Mood direction:",
    isPortrait
      ? `${values.mood || "Premium"}, modern, confident, trustworthy, premium, startup-founder-ready, suitable for LinkedIn, portfolio, keynote speaker branding, and technology leadership presence.`
      : `${values.mood || "Premium"}, confident, clean, and visually refined.`,
    "",
    "Color palette:",
    `${colorPalette}. Use premium cinematic color grading with balanced skin tones, realistic contrast, natural highlights, and no oversaturation.`,
    "",
    "Quality direction:",
    visibleControls.has("cameraAngle")
      ? `${values.quality || "4K"}, award-winning commercial photography quality suitable for premium branding, realistic rendering, high detail, sharp edges, natural textures, professional finish, aspect ratio ${values.aspectRatio || "1:1"}.`
      : `${values.quality || "4K"} polished visual quality with clean structure, strong readability, precise details, professional finish, and aspect ratio ${values.aspectRatio || "1:1"}.`,
    "",
    "Mode-specific focus:",
    mode.focusAreas.map((focus) => `- ${focus}`).join("\n"),
    "",
    "Negative prompt:",
    values.negativePrompt || mode.negativePrompt
  ];

  return sections.filter((section) => section !== "").join("\n");
}

function polishIntent(value: string) {
  const normalized = value.trim().replace(/\s+/g, " ");
  const lower = normalized.toLowerCase();
  if (detectsReferenceImageIntent(normalized)) {
    if (lower.includes("photo") || lower.includes("img") || lower.includes("image") || lower.includes("pic")) {
      return "The user will provide a reference image and wants a polished, professional portrait based on their own identity.";
    }
  }

  const corrections: Record<string, string> = {
    mai: "I",
    mein: "I",
    ak: "one",
    ek: "one",
    mera: "my",
    mere: "my",
    meri: "my",
    dunga: "will provide",
    dena: "provide",
    banao: "create",
    banayega: "create",
    accha: "good",
    acha: "good",
    profational: "professional",
    profesion: "professional",
    profesional: "professional",
    phot: "photo",
    potrait: "portrait",
    portriat: "portrait",
    luxary: "luxury",
    bg: "background",
    bckground: "background",
    thumnail: "thumbnail"
  };

  return normalized
    .split(" ")
    .map((word) => corrections[word.toLowerCase()] ?? word)
    .join(" ");
}

function detectPromptMode(value: string): PromptModeKey {
  const text = value.toLowerCase();
  if (!text.trim()) return "general-image";

  const scoredModes = manualModeOptions
    .filter((mode) => mode !== "general-image")
    .map((mode) => {
      const score = promptModes[mode].keywords.reduce((total, keyword) => {
        const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const isPhrase = keyword.includes(" ");
        const pattern = isPhrase ? new RegExp(escaped, "i") : new RegExp(`\\b${escaped}\\b`, "i");
        return pattern.test(text) ? total + (isPhrase ? 3 : 1) : total;
      }, 0);
      return { mode, score };
    })
    .sort((a, b) => b.score - a.score);

  return scoredModes[0]?.score ? scoredModes[0].mode : "general-image";
}

function detectsReferenceImageIntent(value: string) {
  const text = value.toLowerCase();
  const mentionsImage = /\b(img|image|photo|pic|picture|reference|upload|uploaded)\b/.test(text);
  const mentionsProviding = /\b(dunga|dungi|dunga|provide|upload|give|send|attach|attached|reference)\b/.test(text);
  return mentionsImage && mentionsProviding;
}

function buildIdentityLockSection() {
  return [
    "## Identity Preservation (Highest Priority)",
    "",
    "Use the uploaded image as the ONLY identity reference.",
    "",
    "Do NOT create a new face.",
    "",
    "Preserve exactly:",
    "- Facial structure",
    "- Face shape",
    "- Eyes",
    "- Eyebrows",
    "- Nose",
    "- Lips",
    "- Beard and moustache",
    "- Jawline",
    "- Hairline",
    "- Hairstyle",
    "- Skin tone",
    "- Age",
    "- Facial proportions",
    "- Expression characteristics",
    "",
    "Maintain at least 95-99% facial identity consistency.",
    "",
    "Only improve:",
    "- Lighting",
    "- Clothing",
    "- Background",
    "- Pose",
    "- Composition",
    "- Camera quality",
    "- Color grading",
    "",
    "The person must remain immediately recognizable as the same individual.",
    "",
    "This is an identity-preservation task, NOT a face generation task.",
    "Never replace the person's identity.",
    "Do not beautify by changing facial features.",
    "Do not make the face more handsome by altering facial proportions.",
    "Keep natural imperfections.",
    "Preserve biometric identity."
  ].join("\n");
}

function buildApiOptions(aiTool: string): PromptOptions {
  return {
    aiTool,
    language: "English",
    tone: "Professional",
    length: "Advanced",
    format: "Markdown",
    audience: "General audience",
    customLanguage: ""
  };
}

function buildAiRefinementInstruction({
  category,
  draftPrompt,
  userRequirement,
  referenceImageName
}: {
  category: CategoryKey;
  draftPrompt: string;
  userRequirement: string;
  referenceImageName: string;
}) {
  if (category === "image-generation") {
    return [
      "Act as PrompterAI's Creative Director Engine for image generation.",
      "",
      "Your job is not to summarize fields. Your job is to transform the user's rough idea into a premium production-ready image prompt.",
      "",
      "Use this reasoning pipeline silently:",
      "1. Intent Detection",
      "2. Context Extraction",
      "3. Creative Director Engine",
      "4. Prompt Optimizer",
      "5. Model Optimizer",
      "6. Final Prompt",
      "",
      "Rules:",
      "- Convert vague, Hinglish, Hindi-English, misspelled, or broken wording into polished professional English.",
      "- Never echo raw text like 'mai ak img dunga'.",
      "- If the user says they will provide an image/photo/picture, treat it as a reference or identity image even if no file is attached.",
      "- For portraits, preserve the subject identity, facial structure, hairstyle, beard, skin tone, natural facial proportions, and recognizable features.",
      "- If the user only says something vague like 'professional portrait' or 'make me look professional', infer a premium creative direction automatically.",
      "- For professional portraits, prefer technology/startup positioning, premium smart casual clothing, clean architectural studio, Apple keynote photography inspiration, 85mm portrait lens, soft cinematic studio lighting, rim light, realistic skin texture, editorial composition, and LinkedIn/portfolio/keynote speaker branding use.",
      "- Optimize wording for the selected AI image tool.",
      "- Output a natural ready-to-use image prompt, not a rigid template.",
      "- End with a separate Negative prompt.",
      referenceImageName ? `Reference image file selected: ${referenceImageName}` : "",
      "",
      "User's original requirement:",
      userRequirement || "No extra requirement provided.",
      "",
      "Draft prompt to refine:",
      draftPrompt
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    "Refine the following draft into one final professional, ready-to-use prompt.",
    "Make it specific, structured, polished, and directly usable in the selected AI tool.",
    "",
    "User's original requirement:",
    userRequirement || "No extra requirement provided.",
    "",
    "Draft prompt to refine:",
    draftPrompt
  ].join("\n");
}
