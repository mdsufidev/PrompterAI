import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="min-h-[calc(100vh-4.25rem)] bg-neutral-50 px-4 py-10 text-neutral-900 transition-colors duration-300 dark:bg-neutral-950 dark:text-neutral-100 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="hidden lg:block">
          <p className="text-sm font-semibold text-[#0071e3]">{eyebrow}</p>
          <h1 className="mt-4 max-w-xl text-5xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-100">
            {title}
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-neutral-600 dark:text-neutral-400">{description}</p>
          <div className="mt-8 grid max-w-md gap-3 text-sm text-neutral-600 dark:text-neutral-400">
            {["Secure Firebase authentication", "Google and email sign-in", "Persistent auth state across reloads"].map((item) => (
              <div key={item} className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="rounded-[28px] border border-neutral-200 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-900 sm:p-6">
            <div className="mb-6 lg:hidden">
              <p className="text-sm font-semibold text-[#0071e3]">{eyebrow}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-100">{title}</h1>
              <p className="mt-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{description}</p>
            </div>
            {children}
            {footer ? <div className="mt-6 border-t border-neutral-200 pt-5 text-center text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">{footer}</div> : null}
          </div>
          <p className="mt-5 text-center text-xs text-neutral-500 dark:text-neutral-500">
            By continuing, you agree to PrompterAI&apos;s{" "}
            <Link href="/terms" className="font-semibold text-neutral-900 hover:underline dark:text-neutral-100">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-semibold text-neutral-900 hover:underline dark:text-neutral-100">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
