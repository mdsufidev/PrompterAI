"use client";

import { useEffect, useMemo } from "react";
import type { PromptCategoryId, PromptOptions } from "@/types/prompt";

export const defaultOptions: PromptOptions = {
  aiTool: "ChatGPT",
  language: "English",
  tone: "Professional",
  length: "Detailed",
  format: "Markdown",
  audience: "General audience",
  customLanguage: ""
};

type FieldKey = keyof Pick<PromptOptions, "aiTool" | "language" | "tone" | "length" | "format" | "audience">;
type OptionField = { key: FieldKey; label: string; values: string[] };

const sharedFields: OptionField[] = [
  { key: "language", label: "Output Language", values: ["English", "Hindi", "Hinglish", "Urdu", "Custom"] },
  { key: "tone", label: "Tone", values: ["Professional", "Friendly", "Creative", "Formal", "Simple", "Persuasive", "Technical", "Premium"] },
  { key: "length", label: "Prompt Depth", values: ["Short", "Detailed", "Advanced"] },
  { key: "format", label: "Output Format", values: ["Plain text", "Step-by-step", "Bullet points", "JSON structure", "Markdown", "Code-focused format"] }
];

const categoryFields: Partial<Record<PromptCategoryId, OptionField[]>> = {
  coding: [
    { key: "aiTool", label: "AI Tool", values: ["ChatGPT", "Gemini", "Claude", "Cursor", "GitHub Copilot", "Generic AI Tool"] },
    { key: "audience", label: "Target User", values: ["Developer", "Beginner", "Engineering team", "Technical lead", "Product builder"] }
  ],
  design: [
    { key: "aiTool", label: "Design Tool", values: ["ChatGPT", "Gemini", "Claude", "Figma AI", "Generic AI Tool"] },
    { key: "audience", label: "Design Audience", values: ["Designer", "Product manager", "Business owner", "Developer", "General audience"] }
  ],
  image: [
    { key: "aiTool", label: "Image Tool", values: ["Midjourney", "DALL-E", "Gemini", "Stable Diffusion", "Generic AI Tool"] },
    { key: "audience", label: "Visual Use", values: ["Marketing team", "Designer", "Creator", "Business owner", "General audience"] }
  ],
  video: [
    { key: "aiTool", label: "Video Tool", values: ["Runway", "Veo", "Pika", "Sora", "Generic AI Tool"] },
    { key: "audience", label: "Video Audience", values: ["Creator", "Marketing team", "Educator", "Business owner", "General audience"] }
  ],
  resume: [
    { key: "aiTool", label: "AI Tool", values: ["ChatGPT", "Gemini", "Claude", "Generic AI Tool"] },
    { key: "audience", label: "Reviewer", values: ["Recruiter", "Hiring manager", "ATS system", "Career coach"] }
  ],
  freelance: [
    { key: "aiTool", label: "AI Tool", values: ["ChatGPT", "Gemini", "Claude", "Generic AI Tool"] },
    { key: "audience", label: "Client Type", values: ["Startup founder", "Business owner", "Technical client", "Non-technical client", "Agency"] }
  ]
};

const fallbackFields: OptionField[] = [
  { key: "aiTool", label: "AI Tool", values: ["ChatGPT", "Gemini", "Claude", "Generic AI Tool"] },
  { key: "audience", label: "Target Audience", values: ["Beginner", "Student", "Developer", "Business owner", "Customer", "Recruiter", "General audience"] }
];

export default function AdvancedOptions({
  category,
  options,
  onChange,
  extraContext,
  setExtraContext
}: {
  category?: PromptCategoryId | "";
  options: PromptOptions;
  onChange: (options: PromptOptions) => void;
  extraContext: string;
  setExtraContext: (value: string) => void;
}) {
  const fields = useMemo(() => [...(category && categoryFields[category] ? categoryFields[category] : fallbackFields), ...sharedFields], [category]);

  useEffect(() => {
    const next = { ...options };
    let changed = false;

    for (const field of fields) {
      if (!field.values.includes(next[field.key])) {
        next[field.key] = field.values[0];
        changed = true;
      }
    }

    if (changed) onChange(next);
  }, [fields, onChange, options]);

  return (
    <section className="rounded-[28px] border border-black/6 bg-white/85 p-5 shadow-sm backdrop-blur-xl">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-[#1d1d1f]">Relevant Options</h2>
        <p className="mt-1 text-sm text-[#6e6e73]">Only the most useful controls for the selected category are shown.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="grid gap-2 text-sm font-semibold text-[#1d1d1f]">
            {field.label}
            <select
              value={field.values.includes(options[field.key]) ? options[field.key] : field.values[0]}
              onChange={(event) => onChange({ ...options, [field.key]: event.target.value })}
              className="h-11 rounded-2xl border border-black/8 bg-[#fbfbfd] px-3 text-sm font-normal text-[#1d1d1f] outline-none transition focus:border-[#ffffff] focus:ring-4 focus:ring-[#0071e3]/10"
            >
              {field.values.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {options.language === "Custom" ? (
        <label className="mt-4 grid gap-2 text-sm font-semibold text-[#1d1d1f]">
          Custom language
          <input
            value={options.customLanguage ?? ""}
            onChange={(event) => onChange({ ...options, customLanguage: event.target.value })}
            placeholder="Example: Spanish, Arabic, Tamil"
            className="h-11 rounded-2xl border border-black/8 bg-[#fbfbfd] px-3 text-sm font-normal text-[#1d1d1f] outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10"
          />
        </label>
      ) : null}
      <label className="mt-4 grid gap-2 text-sm font-semibold text-[#1d1d1f]">
        Extra context
        <textarea
          value={extraContext}
          onChange={(event) => setExtraContext(event.target.value.slice(0, 5000))}
          rows={4}
          placeholder="Add important details, restrictions, brand name, technology stack, target users, style preferences, etc."
          className="resize-y rounded-[18px] border border-black/8 bg-[#fbfbfd] p-3 text-sm font-normal leading-6 text-[#1d1d1f] outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10"
        />
        <span className="text-xs text-[#86868b]">{extraContext.length.toLocaleString()} / 5,000</span>
      </label>
    </section>
  );
}
