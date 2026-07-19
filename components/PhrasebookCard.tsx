import Link from "next/link";
import { formatDotDate } from "@/lib/date";
import { ITEM_TYPE_LABEL } from "@/types/generated-item";
import type { SavedItemWithContext } from "@/lib/entry-stats";

export function PhrasebookCard({ entryId, item, sourceTaskText }: SavedItemWithContext) {
  return (
    <Link
      href={`/phrasebook/${item.id}?entry=${entryId}`}
      className="surface-card flex flex-col gap-2 p-4 transition-shadow hover:shadow-[0_2px_8px_rgba(16,24,40,0.08)]"
    >
      <span className="w-fit rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-500">
        {ITEM_TYPE_LABEL[item.itemType]}
      </span>
      <p className="text-[19px] font-bold leading-snug text-foreground">{item.english}</p>
      <p className="text-[13px] leading-snug text-muted-foreground">{item.korean}</p>
      <div className="mt-1 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-xs text-muted-foreground">
        <span>처음 저장한 날 {formatDotDate(item.savedAt ?? "")}</span>
        <span className="truncate pl-2">{sourceTaskText}</span>
      </div>
    </Link>
  );
}
