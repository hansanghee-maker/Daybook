import Link from "next/link";
import { formatDotDate } from "@/lib/date";
import { ITEM_TYPE_LABEL } from "@/types/generated-item";
import type { SavedItemWithContext } from "@/lib/entry-stats";

export function PhrasebookCard({ entryId, item, sourceTaskText }: SavedItemWithContext) {
  return (
    <Link
      href={`/phrasebook/${item.id}?entry=${entryId}`}
      className="flex flex-col gap-2 rounded-3xl border border-border bg-white p-4 transition-colors hover:border-black/15"
    >
      <span className="w-fit rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
        {ITEM_TYPE_LABEL[item.itemType]}
      </span>
      <p className="text-[15px] font-semibold leading-snug text-foreground">{item.english}</p>
      <p className="text-sm leading-snug text-muted-foreground">{item.korean}</p>
      <div className="mt-1 flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted-foreground">
        <span>처음 저장한 날 {formatDotDate(item.savedAt ?? "")}</span>
        <span className="truncate pl-2">{sourceTaskText}</span>
      </div>
    </Link>
  );
}
