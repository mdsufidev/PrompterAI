"use client";

import { motion } from "framer-motion";
import Icon from "@/components/Icon";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/prompt";

export default function CategoryCard({ category, active, onClick }: { category: Category; active?: boolean; onClick?: () => void }) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={cn(
        "group h-full rounded-[22px] border bg-white/85 p-4 text-left shadow-sm backdrop-blur-xl transition hover:shadow-[0_16px_38px_rgba(0,0,0,0.06)] dark:bg-neutral-900/85 dark:hover:bg-neutral-800 dark:hover:shadow-none",
        active
          ? "border-neutral-900 ring-4 ring-neutral-900/10 dark:border-white dark:ring-white/10"
          : "border-black/6 hover:border-black/12 dark:border-white/10 dark:hover:border-white/20"
      )}
    >
      <span className={cn("mb-3 flex h-10 w-10 items-center justify-center rounded-2xl transition", active ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950" : "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100")}>
        <Icon name={category.icon} size={19} />
      </span>
      <span className="block font-semibold text-neutral-900 dark:text-neutral-100">{category.name}</span>
      <span className="mt-1 block text-sm leading-6 text-neutral-600 dark:text-neutral-400">{category.description}</span>
    </motion.button>
  );
}
