import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatFullDate } from "@/lib/date";
import { countSavedByTypes, savedItemsOf } from "@/lib/entry-stats";
import type { DailyEntry } from "@/types/entry";

export function DailyEntryCard({ entry }: { entry: DailyEntry }) {
  const coreCount = countSavedByTypes(entry, ["CORE_EXPRESSION"]);
  const sentenceCount = countSavedByTypes(entry, ["BASE_SENTENCE", "RELATED_SENTENCE"]);
  const savedCount = savedItemsOf(entry).length;

  return (
    <Link
      href={`/entry/${entry.id}`}
      className="flex flex-col gap-4 rounded-3xl border border-border bg-white p-5 transition-colors hover:border-black/15"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {formatFullDate(entry.entryDate)}
        </span>
        <span className="text-xs font-medium text-muted-foreground">
          오늘 한 일 {entry.tasks.length}개
        </span>
      </div>
      <div className="flex gap-6">
        <Stat label="저장한 표현" value={coreCount} />
        <Stat label="저장한 문장" value={sentenceCount} />
        <Stat label="전체" value={savedCount} />
      </div>
      <div className="flex items-center justify-between border-t border-border pt-3 text-sm font-medium text-foreground">
        오늘 기록 보기
        <ChevronRight className="size-4 text-muted-foreground" />
      </div>
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-lg font-bold text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
