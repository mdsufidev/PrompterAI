import { Inbox } from "lucide-react";

export default function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-[28px] border border-dashed border-black/12 bg-white/85 p-10 text-center shadow-sm backdrop-blur-xl">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f5f7] text-[#ffffff]">
        <Inbox size={22} />
      </div>
      <h2 className="text-lg font-semibold text-[#1d1d1f]">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#6e6e73]">{description}</p>
    </div>
  );
}
