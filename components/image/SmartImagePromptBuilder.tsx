"use client";

import { Badge, Camera, ChevronDown, Clipboard, Clapperboard, Gamepad2, LayoutGrid, Package, PlaySquare, RefreshCw, Sparkles, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Button, Card, FormInput, FormSelect, FormTextarea, PageShell } from "@/components/ui/apple";
import { useToast } from "@/components/Toast";
import { cn } from "@/lib/utils";

type ImageTypeId = "logo" | "product" | "portrait" | "poster" | "youtube" | "interior" | "food" | "game";
type SmartField = { key: string; label: string; placeholder: string; options?: string[] };

type ImageType = {
  id: ImageTypeId;
  title: string;
  icon: LucideIcon;
  starter: string;
};

const imageTypes: ImageType[] = [
  { id: "logo", title: "Logo Design", icon: Badge, starter: "Create a premium minimal logo for a modern AI productivity brand." },
  { id: "product", title: "Product Photography", icon: Package, starter: "Create a luxury product photo of a matte black perfume bottle." },
  { id: "portrait", title: "Portrait", icon: UserRound, starter: "Create a professional portrait of a confident startup founder." },
  { id: "poster", title: "Poster", icon: Clapperboard, starter: "Create a cinematic poster for a futuristic technology event." },
  { id: "youtube", title: "YouTube Thumbnail", icon: PlaySquare, starter: "Create a bold YouTube thumbnail about AI tools for creators." },
  { id: "interior", title: "Interior Design", icon: LayoutGrid, starter: "Create a minimal Apple-inspired home office interior with soft natural light." },
  { id: "food", title: "Food Photography", icon: Camera, starter: "Create a premium restaurant food photo of a gourmet burger." },
  { id: "game", title: "Game Art", icon: Gamepad2, starter: "Create a detailed fantasy game character concept with cinematic lighting." }
];

const categoryFields: Record<ImageTypeId, SmartField[]> = {
  logo: [
    { key: "brandName", label: "Brand Name", placeholder: "PrompterAI" },
    { key: "businessType", label: "Business Type", placeholder: "AI tool, agency, cafe..." },
    { key: "logoStyle", label: "Logo Style", placeholder: "Minimal", options: ["Minimal", "Luxury", "Modern", "Geometric", "Monogram", "Wordmark"] },
    { key: "iconIdea", label: "Icon Idea", placeholder: "Spark, letter mark, abstract wave..." },
    { key: "colorPalette", label: "Color Palette", placeholder: "Black, white, blue accent..." },
    { key: "typography", label: "Typography", placeholder: "Clean modern sans-serif..." },
    { key: "mood", label: "Mood", placeholder: "Premium", options: ["Premium", "Trustworthy", "Playful", "Bold", "Calm", "Futuristic"] },
    { key: "background", label: "Background", placeholder: "White, transparent, dark mockup..." }
  ],
  product: [
    { key: "productName", label: "Product Name", placeholder: "Glow Serum" },
    { key: "productType", label: "Product Type", placeholder: "Cosmetic, watch, bottle..." },
    { key: "background", label: "Background", placeholder: "Studio, marble, lifestyle..." },
    { key: "lighting", label: "Lighting", placeholder: "Soft studio light" },
    { key: "cameraAngle", label: "Camera Angle", placeholder: "45-degree hero shot" },
    { key: "mood", label: "Mood", placeholder: "Premium" },
    { key: "colorPalette", label: "Color Palette", placeholder: "Gold and black, neutral..." }
  ],
  portrait: [
    { key: "personType", label: "Person Type", placeholder: "Founder, student, doctor..." },
    { key: "style", label: "Style", placeholder: "Realistic", options: ["Realistic", "LinkedIn", "Cinematic", "3D Avatar", "Cartoon", "Anime"] },
    { key: "clothing", label: "Clothing", placeholder: "Suit, hoodie, lab coat..." },
    { key: "background", label: "Background", placeholder: "Studio, office, city..." },
    { key: "lighting", label: "Lighting", placeholder: "Soft key light" },
    { key: "mood", label: "Mood", placeholder: "Professional" }
  ],
  poster: [
    { key: "title", label: "Title / Topic", placeholder: "Event, film, launch..." },
    { key: "style", label: "Poster Style", placeholder: "Cinematic", options: ["Cinematic", "Sci-Fi", "Cyberpunk", "Fantasy", "Horror", "Minimal"] },
    { key: "mainVisual", label: "Main Visual", placeholder: "Hero character, product, city..." },
    { key: "background", label: "Background", placeholder: "Space, city, smoke..." },
    { key: "mood", label: "Mood", placeholder: "Dramatic" },
    { key: "colorPalette", label: "Color Palette", placeholder: "Neon blue, red-black..." }
  ],
  youtube: [
    { key: "topic", label: "Video Topic", placeholder: "AI tools, finance tips..." },
    { key: "emotion", label: "Emotion", placeholder: "Excited", options: ["Excited", "Surprised", "Confident", "Curious", "Dramatic"] },
    { key: "mainElement", label: "Main Element", placeholder: "Face, product, chart..." },
    { key: "background", label: "Background", placeholder: "Gradient, screenshot, studio..." },
    { key: "textSpace", label: "Text Space", placeholder: "Left side, top area..." },
    { key: "colorPalette", label: "Color Palette", placeholder: "Yellow black, blue white..." }
  ],
  interior: [
    { key: "roomType", label: "Room Type", placeholder: "Bedroom, kitchen, office..." },
    { key: "style", label: "Interior Style", placeholder: "Modern", options: ["Modern", "Minimal", "Japandi", "Luxury", "Scandinavian"] },
    { key: "materials", label: "Materials", placeholder: "Wood, glass, marble..." },
    { key: "lighting", label: "Lighting", placeholder: "Natural window light" },
    { key: "mood", label: "Mood", placeholder: "Calm" },
    { key: "colorPalette", label: "Color Palette", placeholder: "White oak, beige..." }
  ],
  food: [
    { key: "dishName", label: "Dish / Drink", placeholder: "Coffee, burger, pizza..." },
    { key: "style", label: "Food Style", placeholder: "Restaurant menu", options: ["Restaurant menu", "Editorial", "Rustic", "Luxury", "Minimal"] },
    { key: "background", label: "Background", placeholder: "Wood table, marble..." },
    { key: "lighting", label: "Lighting", placeholder: "Soft natural light" },
    { key: "cameraAngle", label: "Camera Angle", placeholder: "Top-down, close-up..." },
    { key: "mood", label: "Mood", placeholder: "Fresh" }
  ],
  game: [
    { key: "assetType", label: "Asset Type", placeholder: "Character, weapon, environment..." },
    { key: "genre", label: "Genre", placeholder: "Fantasy", options: ["Fantasy", "Sci-Fi", "Medieval", "Cyberpunk", "Horror"] },
    { key: "mainDetails", label: "Main Details", placeholder: "Armor, creature, world..." },
    { key: "environment", label: "Environment", placeholder: "Forest, spaceship, castle..." },
    { key: "lighting", label: "Lighting", placeholder: "Cinematic rim light" },
    { key: "mood", label: "Mood", placeholder: "Epic" }
  ]
};

const categoryDefaults: Record<ImageTypeId, Record<string, string>> = {
  logo: { brandName: "Premium brand", businessType: "modern premium business", logoStyle: "Minimal", iconIdea: "simple memorable icon", colorPalette: "black, white, subtle blue accent", typography: "clean modern sans-serif", mood: "Premium", background: "white or transparent background" },
  product: { productName: "Hero product", productType: "premium consumer product", background: "clean studio background", lighting: "Soft studio light", cameraAngle: "45-degree angle", mood: "Premium", colorPalette: "neutral premium palette" },
  portrait: { personType: "professional person", style: "Realistic", clothing: "clean professional clothing", background: "clean studio background", lighting: "Soft key light", mood: "Professional" },
  poster: { title: "Premium poster", style: "Cinematic", mainVisual: "strong central subject", background: "dramatic background", mood: "Dramatic", colorPalette: "high-contrast cinematic palette" },
  youtube: { topic: "video topic", emotion: "Excited", mainElement: "clear focal subject", background: "high-contrast background", textSpace: "clear headline space", colorPalette: "bold high-contrast palette" },
  interior: { roomType: "modern interior room", style: "Modern", materials: "premium natural materials", lighting: "Natural window light", mood: "Calm", colorPalette: "warm neutral palette" },
  food: { dishName: "signature dish", style: "Restaurant menu", background: "premium table setting", lighting: "Soft natural light", cameraAngle: "45-degree angle", mood: "Fresh" },
  game: { assetType: "game character concept", genre: "Fantasy", mainDetails: "highly detailed hero design", environment: "atmospheric game environment", lighting: "Cinematic rim light", mood: "Epic" }
};

const defaultValues: Record<string, string> = {
  style: "Realistic",
  mood: "Premium",
  aspectRatio: "1:1",
  quality: "Professional",
  lighting: "Soft studio light",
  cameraAngle: "Eye level",
  background: "clean premium white background",
  colorPalette: "soft white, charcoal black, subtle blue accent",
  negativePrompt: "low quality, blurry, distorted, watermark, text artifacts, bad anatomy, messy composition",
  extraDetails: "crisp details, soft shadows, refined Apple-inspired composition"
};

const targetAiTools = ["ChatGPT", "Gemini", "Midjourney", "Flux", "Ideogram", "Leonardo AI"];
const qualityModes = ["Fast", "Balanced", "Professional"];
const styleOptions = ["Realistic", "Minimal", "Cinematic", "Anime", "3D", "Luxury", "Watercolor", "Cyberpunk"];
const moodOptions = ["Premium", "Calm", "Bold", "Elegant", "Playful", "Futuristic", "Dramatic"];
const ratios = ["1:1", "16:9", "9:16", "4:5", "3:2"];

export default function SmartImagePromptBuilder() {
  const [selectedType, setSelectedType] = useState<ImageTypeId>("logo");
  const [targetAI, setTargetAI] = useState("Midjourney");
  const [requirement, setRequirement] = useState("");
  const [commonData, setCommonData] = useState({
    style: "Realistic",
    mood: "Premium",
    aspectRatio: "1:1",
    quality: "Professional",
    lighting: "",
    cameraAngle: "",
    background: "",
    colorPalette: "",
    negativePrompt: "",
    extraDetails: ""
  });
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const { showToast } = useToast();

  const imageType = imageTypes.find((type) => type.id === selectedType) ?? imageTypes[0];
  const fields = categoryFields[selectedType];

  const detectedDetails = useMemo(() => {
    return Object.fromEntries(fields.map((field) => [field.key, extractFromUserText(requirement, field.key, selectedType)]));
  }, [fields, requirement, selectedType]);

  const resolvedCategoryData = useMemo(() => {
    return Object.fromEntries(fields.map((field) => [field.key, formData[field.key]?.trim() || detectedDetails[field.key] || categoryDefaults[selectedType][field.key] || "best fit"]));
  }, [detectedDetails, fields, formData, selectedType]);

  const finalPrompt = useMemo(() => buildImagePrompt(selectedType, requirement, { ...commonData, ...resolvedCategoryData }, targetAI), [commonData, requirement, resolvedCategoryData, selectedType, targetAI]);
  const negativePrompt = commonData.negativePrompt || defaultValues.negativePrompt;

  function updateCommon(key: keyof typeof commonData, value: string) {
    setCommonData((current) => ({ ...current, [key]: value }));
  }

  function resetBuilder() {
    setSelectedType("logo");
    setTargetAI("Midjourney");
    setRequirement("");
    setCommonData({
      style: "Realistic",
      mood: "Premium",
      aspectRatio: "1:1",
      quality: "Professional",
      lighting: "",
      cameraAngle: "",
      background: "",
      colorPalette: "",
      negativePrompt: "",
      extraDetails: ""
    });
    setFormData({});
    setAdvancedOpen(false);
    showToast("Image builder reset", "info");
  }

  async function copyPrompt() {
    await navigator.clipboard.writeText(`${finalPrompt}\n\nNegative prompt: ${negativePrompt}`);
    showToast("Image prompt copied");
  }

  return (
    <PageShell className="max-w-350 py-5 lg:py-6">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#0071e3]">Smart Image Prompt Builder</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1d1d1f] sm:text-3xl">Compact image prompt workspace.</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#6e6e73]">Select a type, add your idea, tune key fields, and copy the final prompt from the sticky preview.</p>
        </div>
        <Button type="button" variant="secondary" onClick={resetBuilder} className="min-h-10 px-4">
          <RefreshCw size={15} />
          Reset
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(390px,0.72fr)]">
        <Card className="p-4">
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-[#1d1d1f]">Image Type</h2>
              <span className="text-xs text-[#86868b]">8 types</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {imageTypes.map((type) => {
                const active = type.id === selectedType;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => {
                      setSelectedType(type.id);
                      setFormData({});
                      setRequirement((current) => current || type.starter);
                    }}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition hover:-translate-y-0.5",
                      active ? "border-[#1d1d1f] bg-[#1d1d1f] text-white shadow-sm" : "border-black/8 bg-[#fbfbfd] text-[#1d1d1f] hover:bg-white"
                    )}
                  >
                    <type.icon size={15} />
                    {type.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <FormSelect label="Target AI" value={targetAI} onChange={(event) => setTargetAI(event.target.value)} className="h-10">
              {targetAiTools.map((tool) => (
                <option key={tool}>{tool}</option>
              ))}
            </FormSelect>
            <FormSelect label="Quality" value={commonData.quality} onChange={(event) => updateCommon("quality", event.target.value)} className="h-10">
              {qualityModes.map((mode) => (
                <option key={mode}>{mode}</option>
              ))}
            </FormSelect>
          </div>

          <FormTextarea
            label="Requirement"
            value={requirement}
            onChange={(event) => setRequirement(event.target.value)}
            rows={4}
            placeholder={imageType.starter}
            className="mt-3 min-h-28"
          />

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <FormSelect label="Style" value={commonData.style} onChange={(event) => updateCommon("style", event.target.value)} className="h-10">
              {styleOptions.map((style) => (
                <option key={style}>{style}</option>
              ))}
            </FormSelect>
            <FormSelect label="Mood" value={commonData.mood} onChange={(event) => updateCommon("mood", event.target.value)} className="h-10">
              {moodOptions.map((mood) => (
                <option key={mood}>{mood}</option>
              ))}
            </FormSelect>
            <FormSelect label="Aspect Ratio" value={commonData.aspectRatio} onChange={(event) => updateCommon("aspectRatio", event.target.value)} className="h-10">
              {ratios.map((ratio) => (
                <option key={ratio}>{ratio}</option>
              ))}
            </FormSelect>
          </div>

          <details className="mt-3 rounded-2xl border border-black/6 bg-[#fbfbfd] p-3" open={advancedOpen} onToggle={(event) => setAdvancedOpen(event.currentTarget.open)}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[#1d1d1f]">
              Advanced Options
              <ChevronDown size={16} className={cn("transition", advancedOpen && "rotate-180")} />
            </summary>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <FormInput label="Lighting" value={commonData.lighting} onChange={(event) => updateCommon("lighting", event.target.value)} placeholder="Soft studio light" className="h-10" />
              <FormInput label="Camera Angle" value={commonData.cameraAngle} onChange={(event) => updateCommon("cameraAngle", event.target.value)} placeholder="Eye level, close-up..." className="h-10" />
              <FormInput label="Background" value={commonData.background} onChange={(event) => updateCommon("background", event.target.value)} placeholder="White studio, city..." className="h-10" />
              <FormInput label="Color Palette" value={commonData.colorPalette} onChange={(event) => updateCommon("colorPalette", event.target.value)} placeholder="Black, white, blue accent..." className="h-10" />
              <FormInput label="Negative Prompt" value={commonData.negativePrompt} onChange={(event) => updateCommon("negativePrompt", event.target.value)} placeholder={defaultValues.negativePrompt} className="h-10 md:col-span-2" />
              <FormInput label="Extra Details" value={commonData.extraDetails} onChange={(event) => updateCommon("extraDetails", event.target.value)} placeholder="Composition, texture, lens cues..." className="h-10 md:col-span-2" />
            </div>

            <div className="mt-3 border-t border-black/6 pt-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#86868b]">{imageType.title} fields</p>
              <div className="grid gap-3 md:grid-cols-2">
                {fields.map((field) =>
                  field.options ? (
                    <FormSelect key={field.key} label={field.label} value={formData[field.key] ?? ""} onChange={(event) => setFormData((current) => ({ ...current, [field.key]: event.target.value }))} className="h-10">
                      <option value="">Auto</option>
                      {field.options.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </FormSelect>
                  ) : (
                    <FormInput key={field.key} label={field.label} value={formData[field.key] ?? ""} onChange={(event) => setFormData((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} className="h-10" />
                  )
                )}
              </div>
            </div>
          </details>

          <Button type="button" onClick={copyPrompt} className="mt-4 hidden w-full lg:inline-flex">
            <Sparkles size={16} />
            Generate & Copy Prompt
          </Button>
        </Card>

        <Card className="p-4 lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)] lg:overflow-hidden">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#1d1d1f]">Live Preview</h2>
              <p className="text-sm text-[#6e6e73]">{imageType.title} - {targetAI}</p>
            </div>
            <Button type="button" variant="secondary" onClick={copyPrompt} className="min-h-10 px-4">
              <Clipboard size={15} />
              Copy
            </Button>
          </div>

          <div className="grid max-h-[calc(100vh-13rem)] gap-3 overflow-auto pr-1">
            <PreviewSection title="Detected Details">
              <div className="grid gap-1.5">
                {fields.slice(0, 5).map((field) => (
                  <div key={field.key} className="flex justify-between gap-3 rounded-xl bg-white px-3 py-2 text-xs">
                    <span className="font-semibold text-[#6e6e73]">{field.label}</span>
                    <span className="max-w-[58%] truncate text-right text-[#1d1d1f]">{resolvedCategoryData[field.key]}</span>
                  </div>
                ))}
              </div>
            </PreviewSection>

            <PreviewSection title="Final Prompt">
              <pre className="whitespace-pre-wrap text-sm leading-6 text-[#1d1d1f]">{finalPrompt}</pre>
            </PreviewSection>

            <PreviewSection title="Negative Prompt">
              <p className="text-sm leading-6 text-[#1d1d1f]">{negativePrompt}</p>
            </PreviewSection>

            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="secondary" onClick={resetBuilder} className="min-h-10 px-4">Reset</Button>
              <Button type="button" onClick={copyPrompt} className="min-h-10 px-4">Copy</Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/6 bg-white/90 p-3 shadow-[0_-12px_35px_rgba(0,0,0,0.08)] backdrop-blur-xl lg:hidden">
        <Button type="button" onClick={copyPrompt} className="w-full">
          <Sparkles size={16} />
          Generate & Copy Prompt
        </Button>
      </div>
    </PageShell>
  );
}

function PreviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-black/6 bg-[#fbfbfd] p-3">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#86868b]">{title}</h3>
      {children}
    </section>
  );
}

function extractFromUserText(text: string, field: string, category: ImageTypeId) {
  const lower = text.toLowerCase();
  const selected = imageTypes.find((type) => type.id === category) ?? imageTypes[0];

  if (field === "brandName" || field === "productName") return pickCapitalized(text) || categoryDefaults[category][field];
  if (field === "title" || field === "topic" || field === "mainVisual" || field === "mainElement" || field === "mainDetails") return text || selected.starter;
  if (field === "businessType") return lower.includes("ai") || lower.includes("software") ? "AI software company" : categoryDefaults.logo.businessType;
  if (field === "productType") return lower.includes("watch") ? "luxury watch" : lower.includes("serum") || lower.includes("cosmetic") ? "cosmetic product" : categoryDefaults.product.productType;
  if (field === "personType") return lower.includes("founder") ? "startup founder" : lower.includes("doctor") ? "doctor" : categoryDefaults.portrait.personType;
  if (field === "roomType") return lower.includes("kitchen") ? "kitchen" : lower.includes("office") ? "office" : categoryDefaults.interior.roomType;
  if (field === "dishName") return lower.includes("coffee") ? "coffee" : lower.includes("burger") ? "burger" : categoryDefaults.food.dishName;
  if (field === "assetType") return lower.includes("weapon") ? "weapon design" : lower.includes("environment") ? "game environment" : categoryDefaults.game.assetType;
  if (field === "background" || field === "environment") return detectBackground(lower);
  if (field === "colorPalette") return detectPalette(lower);
  if (field === "mood" || field === "emotion") return lower.includes("dark") ? "Dark" : lower.includes("premium") || lower.includes("luxury") ? "Premium" : categoryDefaults[category][field] || defaultValues.mood;
  if (field === "lighting") return lower.includes("natural") ? "Natural daylight" : lower.includes("dramatic") ? "Dramatic lighting" : categoryDefaults[category][field] || defaultValues.lighting;
  if (field === "cameraAngle") return lower.includes("close") ? "Close-up" : lower.includes("top") ? "Top-down" : categoryDefaults[category][field] || defaultValues.cameraAngle;
  if (field === "style" || field === "logoStyle") return categoryDefaults[category][field] || defaultValues.style;
  if (field === "typography") return categoryDefaults.logo.typography;
  if (field === "iconIdea") return categoryDefaults.logo.iconIdea;
  if (field === "clothing") return categoryDefaults.portrait.clothing;
  if (field === "textSpace") return categoryDefaults.youtube.textSpace;
  if (field === "materials") return categoryDefaults.interior.materials;
  if (field === "genre") return categoryDefaults.game.genre;
  return categoryDefaults[category][field] || "best fit";
}

function buildImagePrompt(category: ImageTypeId, userText: string, formData: Record<string, string>, targetAI = "Midjourney") {
  const selected = imageTypes.find((type) => type.id === category) ?? imageTypes[0];
  const fields = categoryFields[category];
  const categoryDetails = fields.map((field) => `- ${field.label}: ${formData[field.key]}`).join("\n");
  const cleanIntent = polishIntent(userText || selected.starter);
  const isPortrait = category === "portrait";
  const identityLockOn = isPortrait && detectsReferenceImageIntent(userText);

  return [
    identityLockOn ? buildIdentityLockSection() : "",
    identityLockOn
      ? `Edit the uploaded portrait into a premium editorial portrait optimized for ${targetAI} while preserving the exact identity of the person.`
      : isPortrait
        ? `Create a premium editorial-quality professional portrait optimized for ${targetAI}.`
        : `Create a premium ${selected.title.toLowerCase()} image prompt optimized for ${targetAI}.`,
    "",
    "Creative intent:",
    `Transform the user's rough idea into polished professional creative direction: ${cleanIntent}.`,
    "",
    "Creative direction:",
    isPortrait
      ? "Choose the most visually appealing premium editorial concept that best matches the person's facial features, posture, age, personality, and overall presence while maintaining realism."
      : "Choose the most visually appealing premium concept that best matches the subject, intended use case, and selected image model while maintaining realism and commercial polish.",
    "",
    "Reference / Identity:",
    detectsReferenceImageIntent(userText)
      ? category === "portrait"
        ? "Use the user's provided image as the identity source. Preserve the same face, age range, facial structure, skin tone, hairstyle, and recognizable personal features while improving lighting, composition, and polish."
        : "Use the user's provided image as a visual reference for subject details, proportions, materials, and overall identity."
      : "No reference image provided; create a fresh original visual based on the description.",
    "",
    "Subject direction:",
    isPortrait
      ? identityLockOn
        ? "Keep the same person from the uploaded/reference image. Choose premium clothing that best suits the person's age, personality, profession, and natural presence. Use refined fabrics, subtle luxury textures, and authentic styling. Do not alter facial features."
        : `${formData.personType || "professional person"}. Choose premium clothing that best suits the person's age, personality, profession, facial appearance, and natural presence. Use refined fabrics, subtle luxury textures, and authentic styling. If a reference image is provided, preserve the same identity, face shape, age range, skin tone, hairstyle, beard, natural facial proportions, and recognizable features.`
      : cleanIntent,
    "",
    "Style direction:",
    isPortrait
      ? `${formData.style || defaultValues.style} luxury editorial portrait inspired by Apple's keynote photography, modern technology branding, and premium magazine portraiture.`
      : `${formData.style || defaultValues.style}, premium, refined, commercially usable.`,
    "",
    "Composition direction:",
    isPortrait
      ? "Editorial composition with strong visual hierarchy, shallow depth of field, crisp facial detail, clean negative space, and premium LinkedIn / portfolio / keynote speaker branding feel. Use a natural confident expression with relaxed eyes and a subtle authentic smile if it suits the subject."
      : "Strong focal point, clean spacing, balanced layout, professional hierarchy, no clutter.",
    "",
    "Camera direction:",
    isPortrait
      ? "85mm portrait lens at eye level, flattering compression, realistic facial proportions, crisp focus on the eyes, natural lens behavior."
      : `${formData.cameraAngle || defaultValues.cameraAngle}, crisp focus, realistic perspective, flattering framing.`,
    "",
    "Lighting direction:",
    `${formData.lighting || defaultValues.lighting}, cinematic softness, controlled highlights, beautiful rim light, soft shadows, realistic texture, premium depth.`,
    "",
    "Background direction:",
    isPortrait
      ? "Select the most suitable premium background automatically based on the person's look and intent: luxury studio, modern office, minimal architecture, executive workspace, or elegant outdoor bokeh. Keep it refined, realistic, and non-distracting."
      : formData.background || defaultValues.background,
    "",
    "Mood direction:",
    isPortrait
      ? `${formData.mood || defaultValues.mood}, modern, confident, premium, trustworthy, LinkedIn-ready, portfolio-ready, startup-founder-ready.`
      : formData.mood || defaultValues.mood,
    "",
    "Color Palette:",
    `${formData.colorPalette || defaultValues.colorPalette}. Use premium cinematic color grading with balanced skin tones, realistic contrast, natural highlights, and no oversaturation.`,
    "",
    "Category Details:",
    categoryDetails,
    "",
    "Quality:",
    `${formData.quality || defaultValues.quality}, aspect ratio ${formData.aspectRatio || defaultValues.aspectRatio}, award-winning commercial photography quality suitable for magazine covers and premium branding, photorealistic rendering, HDR, ultra realistic skin where relevant, high detail, sharp edges, natural textures, professional finish.`,
    "",
    "Negative Prompt:",
    formData.negativePrompt || defaultValues.negativePrompt
  ].join("\n");
}

function polishIntent(value: string) {
  const normalized = value.trim().replace(/\s+/g, " ");
  const lower = normalized.toLowerCase();
  if (detectsReferenceImageIntent(normalized)) {
    if (lower.includes("photo") || lower.includes("img") || lower.includes("image") || lower.includes("pic")) {
      return "The user will provide a reference image and wants a polished, professional image based on that reference.";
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
    profesional: "professional",
    profesion: "professional",
    potrait: "portrait",
    portriat: "portrait",
    luxary: "luxury",
    bg: "background",
    thumnail: "thumbnail"
  };

  return normalized
    .split(" ")
    .map((word) => corrections[word.toLowerCase()] ?? word)
    .join(" ");
}

function detectsReferenceImageIntent(value: string) {
  const text = value.toLowerCase();
  const mentionsImage = /\b(img|image|photo|pic|picture|reference|upload|uploaded)\b/.test(text);
  const mentionsProviding = /\b(dunga|dungi|provide|upload|give|send|attach|attached|reference)\b/.test(text);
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

function pickCapitalized(text: string) {
  return text.match(/\b[A-Z][A-Za-z0-9]{2,}(?:\s+[A-Z][A-Za-z0-9]{2,})?\b/)?.[0];
}

function detectBackground(text: string) {
  if (text.includes("transparent")) return "transparent background";
  if (text.includes("studio")) return "clean studio background";
  if (text.includes("office")) return "modern office background";
  if (text.includes("city")) return "modern city background";
  return defaultValues.background;
}

function detectPalette(text: string) {
  if (text.includes("black") && text.includes("gold")) return "black and gold";
  if (text.includes("blue")) return "white, charcoal, and blue accent";
  if (text.includes("pastel")) return "soft pastel palette";
  return defaultValues.colorPalette;
}
