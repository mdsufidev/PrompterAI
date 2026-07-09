import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/2">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-600 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} PrompterAI. Create better AI prompts in seconds.</p>
        <div className="flex gap-4">
          <Link href="/generator" className="hover:text-indigo-600">Generator</Link>
          <Link href="/history" className="hover:text-indigo-600">History</Link>
          <Link href="/saved" className="hover:text-indigo-600">Saved</Link>
        </div>
      </div>
    </footer>
  );
}
