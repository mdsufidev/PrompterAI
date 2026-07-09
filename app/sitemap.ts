import type { MetadataRoute } from "next";

const baseUrl = "https://promptai.app";

const routes = [
  "",
  "/about",
  "/categories",
  "/contact",
  "/faq",
  "/generator",
  "/how-it-works",
  "/image-prompt-generator",
  "/prompt-generator",
  "/prompts",
  "/public-prompts",
  "/templates",
  "/privacy",
  "/terms"
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return routes.map((route) => ({
    url: `${baseUrl}${route}/`,
    lastModified,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8
  }));
}
