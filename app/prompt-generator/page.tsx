import { Suspense } from "react";
import PromptGeneratorPage from "@/components/public/PromptGeneratorPage";
import PromptGeneratorSearchParams from "@/components/public/PromptGeneratorSearchParams";

export default function Page() {
  return (
    <Suspense fallback={<PromptGeneratorPage />}>
      <PromptGeneratorSearchParams />
    </Suspense>
  );
}
