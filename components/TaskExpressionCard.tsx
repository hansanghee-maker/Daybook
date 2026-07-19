"use client";

import { RefreshCw } from "lucide-react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SelectableEnglishItem } from "@/components/SelectableEnglishItem";
import { SectionLabel } from "@/components/SectionLabel";
import { cn } from "@/lib/utils";
import { ITEM_TYPE_LABEL, type ItemType } from "@/types/generated-item";
import type { TaskGroup } from "@/types/task-group";

const SECONDARY_SECTIONS: ItemType[] = ["BASE_SENTENCE", "RELATED_SENTENCE"];

interface TaskExpressionCardProps {
  group: TaskGroup;
  index: number;
  onToggleItem: (itemId: string, checked: boolean) => void;
  onSelectAll: () => void;
  onCopyItem: (itemId: string) => void;
  onRegenerate: () => void;
  regenerateDisabled: boolean;
  regenerating?: boolean;
}

export function TaskExpressionCard({
  group,
  index,
  onToggleItem,
  onSelectAll,
  onCopyItem,
  onRegenerate,
  regenerateDisabled,
  regenerating = false,
}: TaskExpressionCardProps) {
  const allSelected = group.items.every((item) => item.isSelected);
  const coreExpression = group.items.find((item) => item.itemType === "CORE_EXPRESSION");
  const secondaryTypes = SECONDARY_SECTIONS.filter((type) =>
    group.items.some((item) => item.itemType === type)
  );

  return (
    <AccordionItem
      value={group.id}
      className="surface-card overflow-hidden"
    >
      <AccordionTrigger className="items-center px-4 py-4 hover:no-underline **:data-[slot=accordion-trigger-icon]:text-muted-foreground">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white">
            {index + 1}
          </span>
          <span className="truncate text-[17px] font-bold tracking-tight text-foreground">
            {group.sourceTaskText}
          </span>
          <span className="ml-auto shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {group.category}
          </span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-4">
        <div className="flex flex-col gap-4 border-t border-zinc-100 pt-4">
          {coreExpression ? (
            <div className="flex flex-col gap-2">
              <SectionLabel className="text-[13px] font-bold text-zinc-400">
                {ITEM_TYPE_LABEL.CORE_EXPRESSION}
              </SectionLabel>
              <SelectableEnglishItem
                item={coreExpression}
                emphasis="primary"
                onToggle={(checked) => onToggleItem(coreExpression.id, checked)}
                onCopy={() => onCopyItem(coreExpression.id)}
              />
            </div>
          ) : null}

          {secondaryTypes.length > 0 ? (
            <div className="flex flex-col gap-2 border-t border-zinc-100 pt-4">
              <SectionLabel className="text-[13px] font-bold text-zinc-400">
                더 확장해서 써보기
              </SectionLabel>
              {secondaryTypes.map((sectionType, i) => {
                const items = group.items.filter((item) => item.itemType === sectionType);
                return (
                  <div
                    key={sectionType}
                    className={cn("flex flex-col gap-1.5", i > 0 && "mt-2 border-t border-zinc-100 pt-3.5")}
                  >
                    <p className="text-xs font-medium text-zinc-400">{ITEM_TYPE_LABEL[sectionType]}</p>
                    <div className="flex flex-col gap-1.5">
                      {items.map((item) => (
                        <SelectableEnglishItem
                          key={item.id}
                          item={item}
                          emphasis="secondary"
                          onToggle={(checked) => onToggleItem(item.id, checked)}
                          onCopy={() => onCopyItem(item.id)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-zinc-100 pt-3.5">
            <button
              type="button"
              onClick={onSelectAll}
              className="text-xs font-semibold text-accent-blue underline underline-offset-2"
            >
              {allSelected ? "전체 선택 해제" : "카드 전체 선택"}
            </button>
            <button
              type="button"
              onClick={onRegenerate}
              disabled={regenerateDisabled}
              className="flex items-center gap-1 text-xs font-medium text-muted-foreground disabled:opacity-30"
            >
              <RefreshCw className={cn("size-3", regenerating && "animate-spin")} />
              {regenerating ? "재생성 중..." : regenerateDisabled ? "재생성 완료" : "재생성"}
            </button>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
