"use client";

import * as Icons from "lucide-react";
import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

export default function Icon({ name, ...props }: LucideProps & { name: string }) {
  const Component = (Icons as unknown as Record<string, ComponentType<LucideProps>>)[name] ?? Icons.Sparkles;
  return <Component {...props} />;
}
