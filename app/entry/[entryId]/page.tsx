"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ChevronLeft, Pencil } from "lucide-react";
import { ScreenContainer } from "@/components/ScreenContainer";
import { SelectableEnglishItem } from "@/components/SelectableEnglishItem";
import { SectionLabel } from "@/components/SectionLabel";
import { useAppStore } from "@/lib/store";
import { formatFullDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import { isPrimaryItemType } from "@/types/generated-item";

export default function EntryDetailPage() {
  const params = useParams<{ entryId: string }>();
  const router = useRouter();
  const { getEntry, removeSavedItem, incrementCopyCount, updateTaskText, ready } = useAppStore();
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");

  if (!ready) return null;

  const entry = getEntry(params.entryId);

  if (!entry) {
    return (
      <ScreenContainer className="flex flex-1 items-center justify-center pb-10 text-center">
        <p className="text-[15px] text-muted-foreground">기록을 찾을 수 없어요.</p>
      </ScreenContainer>
    );
  }

  function startEdit(taskId: string, current: string) {
    setEditingTaskId(taskId);
    setDraftText(current);
  }

  function commitEdit() {
    if (editingTaskId && draftText.trim() && entry) {
      updateTaskText(entry.id, editingTaskId, draftText.trim());
    }
    setEditingTaskId(null);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="뒤로가기"
        className="absolute left-4 top-6 z-10 flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-zinc-100"
      >
        <ChevronLeft className="size-5" />
      </button>
      <ScreenContainer className="pb-10 pt-16">
        <p className="text-sm font-semibold text-muted-foreground">{formatFullDate(entry.entryDate)}</p>

        {entry.imageDataUrl ? (
          <div className="surface-card overflow-hidden">
            <Image
              src={entry.imageDataUrl}
              alt="업로드한 스크린샷"
              width={480}
              height={280}
              unoptimized
              className="h-44 w-full object-cover"
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-3">
          <SectionLabel>오늘 한 일</SectionLabel>
          <ol className="surface-card flex flex-col divide-y divide-zinc-100 px-5 py-2">
            {entry.tasks.map((task, index) => (
              <li key={task.id} className="flex items-center gap-2.5 py-3 text-[15px] text-foreground">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-semibold text-zinc-500">
                  {index + 1}
                </span>
                {editingTaskId === task.id ? (
                  <input
                    autoFocus
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value.slice(0, 60))}
                    onBlur={commitEdit}
                    onKeyDown={(e) => e.key === "Enter" && commitEdit()}
                    className="flex-1 rounded-lg border border-border px-2 py-1 text-sm outline-none"
                  />
                ) : (
                  <>
                    <span className="flex-1">{task.text}</span>
                    <button
                      type="button"
                      onClick={() => startEdit(task.id, task.text)}
                      aria-label="할일 수정"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  </>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-3">
          <SectionLabel>저장한 영어</SectionLabel>
          <div className="flex flex-col gap-5">
            {entry.taskGroups.map((group) => {
              const savedItems = group.items.filter((item) => item.isSelected);
              if (savedItems.length === 0) return null;
              const primaryItems = savedItems.filter((item) => isPrimaryItemType(item.itemType));
              const secondaryItems = savedItems.filter((item) => !isPrimaryItemType(item.itemType));
              return (
                <div key={group.id} className="flex flex-col gap-2">
                  <p className="px-1 text-[13px] font-medium text-muted-foreground">
                    {group.sourceTaskText}
                  </p>
                  <div className="surface-card flex flex-col p-5">
                    {primaryItems.map((item, i) => (
                      <div key={item.id} className={cn(i > 0 && "mt-4 border-t border-zinc-100 pt-4")}>
                        <SelectableEnglishItem
                          item={item}
                          showCheckbox={false}
                          emphasis="primary"
                          onCopy={() => incrementCopyCount(entry.id, item.id)}
                          onDelete={() => removeSavedItem(entry.id, item.id)}
                        />
                      </div>
                    ))}
                    {secondaryItems.length > 0 ? (
                      <div
                        className={cn(
                          "flex flex-col divide-y divide-zinc-100",
                          primaryItems.length > 0 && "mt-4 border-t border-zinc-100"
                        )}
                      >
                        {secondaryItems.map((item) => (
                          <div key={item.id} className="py-3.5 last:pb-0">
                            <SelectableEnglishItem
                              item={item}
                              showCheckbox={false}
                              emphasis="secondary"
                              onCopy={() => incrementCopyCount(entry.id, item.id)}
                              onDelete={() => removeSavedItem(entry.id, item.id)}
                            />
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ScreenContainer>
    </>
  );
}
