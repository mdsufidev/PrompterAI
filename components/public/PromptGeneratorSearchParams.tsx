"use client";

import { useSearchParams } from "next/navigation";
import PromptGeneratorPage from "@/components/public/PromptGeneratorPage";

export default function PromptGeneratorSearchParams() {
  const searchParams = useSearchParams();

  return (
    <PromptGeneratorPage
      initialCategory={searchParams.get("category") ?? undefined}
      initialIdea={searchParams.get("idea") ?? undefined}
    />
  );
}
