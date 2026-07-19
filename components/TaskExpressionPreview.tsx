import type { TaskExpressionPreviewRow } from "@/lib/entry-stats";

export function TaskExpressionPreviewList({ rows }: { rows: TaskExpressionPreviewRow[] }) {
  return (
    <div className="flex flex-col gap-4">
      {rows.map((row, index) => (
        <div key={index} className="flex flex-col gap-1">
          <p className="truncate text-xs text-muted-foreground">{row.taskText}</p>
          {row.coreExpression ? (
            <>
              <p className="text-[18px] font-bold leading-snug text-foreground">{row.coreExpression.english}</p>
              <p className="text-sm text-muted-foreground">{row.coreExpression.korean}</p>
            </>
          ) : (
            <p className="text-sm text-zinc-400">저장한 표현이 없어요</p>
          )}
        </div>
      ))}
    </div>
  );
}
