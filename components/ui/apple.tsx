import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-[#1d1d1f] text-white shadow-sm hover:bg-black hover:shadow-md",
  secondary: "border border-black/8 bg-white text-[#1d1d1f] shadow-sm hover:bg-[#fbfbfd] hover:shadow-md",
  ghost: "bg-[#f5f5f7] text-[#1d1d1f] hover:bg-white hover:shadow-sm",
  danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50"
};

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentPropsWithoutRef<"button"> & { variant?: ButtonVariant }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-50",
        buttonStyles[variant],
        className
      )}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentPropsWithoutRef<typeof Link> & { variant?: ButtonVariant }) {
  return (
    <Link
      {...props}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5",
        buttonStyles[variant],
        className
      )}
    />
  );
}

export function Card({
  as: Element = "div",
  className,
  ...props
}: ComponentPropsWithoutRef<"div"> & { as?: "div" | "article" }) {
  return <Element {...props} className={cn("rounded-2xl border border-black/6 bg-white/85 p-5 shadow-sm backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-neutral-900/85", className)} />;
}

export function Surface({ className, ...props }: ComponentPropsWithoutRef<"section">) {
  return <section {...props} className={cn("rounded-2xl border border-black/6 bg-white/85 p-5 shadow-sm backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-neutral-900/85 sm:p-6", className)} />;
}

export function PageShell({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={cn("mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8 lg:py-10", className)} />;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  centered,
  className
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  centered?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(centered ? "mx-auto max-w-2xl text-center" : "max-w-3xl", className)}>
      {eyebrow ? <p className="text-sm font-semibold text-[#0071e3]">{eyebrow}</p> : null}
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1d1d1f] sm:text-5xl">{title}</h1>
      {description ? <p className="mt-4 text-base leading-7 text-[#6e6e73] sm:text-lg">{description}</p> : null}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_50%_0%,rgba(0,113,227,0.12),rgba(255,255,255,0)_62%)]" />
      <PageShell className="relative py-8 sm:py-10 lg:py-12">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} centered />
        {children ? <div className="mt-8">{children}</div> : null}
      </PageShell>
    </section>
  );
}

export function FormInput({
  label,
  className,
  ...props
}: ComponentPropsWithoutRef<"input"> & { label: string }) {
  return (
    <label className="grid gap-2 text-[15px] font-semibold text-[#1d1d1f] sm:text-sm">
      {label}
      <input
        {...props}
        className={cn(
          "min-h-12 w-full rounded-2xl border border-black/8 bg-[#fbfbfd] px-3 text-[16px] font-normal text-[#1d1d1f] outline-none transition placeholder:text-[#86868b] focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 sm:min-h-11 sm:text-sm",
          className
        )}
      />
    </label>
  );
}

export function FormSelect({
  label,
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"select"> & { label: string }) {
  return (
    <label className="grid gap-2 text-[15px] font-semibold text-[#1d1d1f] sm:text-sm">
      {label}
      <select
        {...props}
        className={cn(
          "min-h-12 w-full rounded-2xl border border-black/8 bg-[#fbfbfd] px-3 text-[16px] font-normal text-[#1d1d1f] outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100 sm:min-h-11 sm:text-sm",
          className
        )}
      >
        {children}
      </select>
    </label>
  );
}

export function FormTextarea({
  label,
  className,
  ...props
}: ComponentPropsWithoutRef<"textarea"> & { label: string }) {
  return (
    <label className="grid gap-2 text-[15px] font-semibold text-[#1d1d1f] sm:text-sm">
      {label}
      <textarea
        {...props}
        className={cn(
          "min-h-35 w-full resize-y rounded-[18px] border border-black/8 bg-[#fbfbfd] px-4 py-3 text-[16px] font-normal leading-7 text-[#1d1d1f] outline-none transition placeholder:text-[#86868b] focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-100 dark:placeholder:text-neutral-500 sm:text-sm sm:leading-6",
          className
        )}
      />
    </label>
  );
}
