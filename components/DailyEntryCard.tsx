import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { TaskExpressionPreviewList } from "@/components/TaskExpressionPreview";
import { formatFullDate } from "@/lib/date";
import { taskExpressionPreviews } from "@/lib/entry-stats";
import type { DailyEntry } from "@/types/entry";

export function DailyEntryCard({ entry }: { entry: DailyEntry }) {
  const rows = taskExpressionPreviews(entry);

  return (
    <Link
      href={`/entry/${entry.id}`}
      className="surface-card flex flex-col gap-4 p-5 transition-shadow hover:shadow-[0_2px_8px_rgba(16,24,40,0.08)]"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">{formatFullDate(entry.entryDate)}</span>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-500">
          오늘 한 일 {entry.tasks.length}개
        </span>
      </div>
      <TaskExpressionPreviewList rows={rows} />
      <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-sm font-medium text-foreground">
        자세히 보기
        <ChevronRight className="size-4 text-muted-foreground" />
      </div>
    </Link>
  );
}
