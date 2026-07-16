"use client";

import { RefreshCw } from "lucide-react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SelectableEnglishItem } from "@/components/SelectableEnglishItem";
import { ITEM_TYPE_LABEL, type ItemType } from "@/types/generated-item";
import type { TaskGroup } from "@/types/task-group";

const SECTION_ORDER: ItemType[] = [
  "CORE_EXPRESSION",
  "BASE_SENTENCE",
  "RELATED_SENTENCE",
  "REUSABLE_CHUNK",
];

interface TaskExpressionCardProps {
  group: TaskGroup;
  index: number;
  onToggleItem: (itemId: string, checked: boolean) => void;
  onSelectAll: () => void;
  onCopyItem: (itemId: string) => void;
  onRegenerate: () => void;
  regenerateDisabled: boolean;
}

export function TaskExpressionCard({
  group,
  index,
  onToggleItem,
  onSelectAll,
  onCopyItem,
  onRegenerate,
  regenerateDisabled,
}: TaskExpressionCardProps) {
  const allSelected = group.items.every((item) => item.isSelected);

  return (
    <AccordionItem
      value={group.id}
      className="overflow-hidden rounded-3xl border border-border bg-white"
    >
      <AccordionTrigger className="items-center px-4 py-4 hover:no-underline **:data-[slot=accordion-trigger-icon]:text-muted-foreground">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-semibold text-muted-foreground">
            {index + 1}
          </span>
          <span className="truncate text-[15px] font-semibold text-foreground">
            {group.sourceTaskText}
          </span>
          <span className="ml-auto shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {group.category}
          </span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onSelectAll}
              className="text-xs font-medium text-muted-foreground underline underline-offset-2"
            >
              {allSelected ? "전체 선택 해제" : "카드 전체 선택"}
            </button>
            <button
              type="button"
              onClick={onRegenerate}
              disabled={regenerateDisabled}
              className="flex items-center gap-1 text-xs font-medium text-muted-foreground disabled:opacity-30"
            >
              <RefreshCw className="size-3" />
              재생성{regenerateDisabled ? " 완료" : ""}
            </button>
          </div>
          {SECTION_ORDER.map((sectionType) => {
            const items = group.items.filter((item) => item.itemType === sectionType);
            if (items.length === 0) return null;
            return (
              <div key={sectionType} className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  {ITEM_TYPE_LABEL[sectionType]}
                </p>
                <div className="flex flex-col gap-2">
                  {items.map((item) => (
                    <SelectableEnglishItem
                      key={item.id}
                      item={item}
                      onToggle={(checked) => onToggleItem(item.id, checked)}
                      onCopy={() => onCopyItem(item.id)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
