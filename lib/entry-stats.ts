import type { DailyEntry } from "@/types/entry";
import type { GeneratedItem, ItemType } from "@/types/generated-item";

export interface SavedItemWithContext {
  item: GeneratedItem;
  entryId: string;
  entryDate: string;
  sourceTaskText: string;
}

export function savedItemsOf(entry: DailyEntry): GeneratedItem[] {
  return entry.taskGroups.flatMap((group) => group.items.filter((item) => item.isSelected));
}

export function countSavedByTypes(entry: DailyEntry, types: ItemType[]): number {
  return savedItemsOf(entry).filter((item) => types.includes(item.itemType)).length;
}

export function allSavedItems(entries: DailyEntry[]): SavedItemWithContext[] {
  return entries
    .filter((entry) => entry.status === "saved")
    .flatMap((entry) =>
      entry.taskGroups.flatMap((group) =>
        group.items
          .filter((item) => item.isSelected)
          .map((item) => ({
            item,
            entryId: entry.id,
            entryDate: entry.entryDate,
            sourceTaskText: group.sourceTaskText,
          }))
      )
    );
}

export function savedEntries(entries: DailyEntry[]): DailyEntry[] {
  return entries.filter((entry) => entry.status === "saved");
}

export interface MonthlySummary {
  recordedDays: number;
  savedCoreExpressions: number;
  savedSentences: number;
}

export interface TaskExpressionPreviewRow {
  taskText: string;
  coreExpression?: { english: string; korean: string };
}

export function taskExpressionPreviews(entry: DailyEntry): TaskExpressionPreviewRow[] {
  return entry.tasks.map((task) => {
    const group = entry.taskGroups.find((g) => g.sourceTaskId === task.id);
    const core = group?.items.find((item) => item.itemType === "CORE_EXPRESSION" && item.isSelected);
    return {
      taskText: task.text,
      coreExpression: core ? { english: core.english, korean: core.korean } : undefined,
    };
  });
}

export function monthlySummary(entries: DailyEntry[], year: number, month: number): MonthlySummary {
  const prefix = `${year}-${(month + 1).toString().padStart(2, "0")}`;
  const inMonth = savedEntries(entries).filter((entry) => entry.entryDate.startsWith(prefix));
  return {
    recordedDays: inMonth.length,
    savedCoreExpressions: inMonth.reduce((sum, e) => sum + countSavedByTypes(e, ["CORE_EXPRESSION"]), 0),
    savedSentences: inMonth.reduce(
      (sum, e) => sum + countSavedByTypes(e, ["BASE_SENTENCE", "RELATED_SENTENCE"]),
      0
    ),
  };
}
