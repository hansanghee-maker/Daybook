"use client";

import { forwardRef, type KeyboardEvent } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskInputRowProps {
  index: number;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onEnter: () => void;
  onDelete?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canDelete: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
}

export const TaskInputRow = forwardRef<HTMLInputElement, TaskInputRowProps>(function TaskInputRow(
  {
    index,
    value,
    placeholder,
    onChange,
    onEnter,
    onDelete,
    onMoveUp,
    onMoveDown,
    canDelete,
    canMoveUp,
    canMoveDown,
  },
  ref
) {
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      onEnter();
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-2xl border border-border bg-zinc-50/60 px-3 py-2.5 focus-within:border-black/20 focus-within:bg-white">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-muted-foreground">
        {index + 1}
      </span>
      <input
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value.slice(0, 60))}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        maxLength={60}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground/60"
      />
      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={!canMoveUp}
          aria-label="위로 이동"
          className={cn(
            "flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors",
            canMoveUp ? "hover:bg-zinc-200" : "opacity-20"
          )}
        >
          <ChevronUp className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={!canMoveDown}
          aria-label="아래로 이동"
          className={cn(
            "flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors",
            canMoveDown ? "hover:bg-zinc-200" : "opacity-20"
          )}
        >
          <ChevronDown className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={!canDelete}
          aria-label="삭제"
          className={cn(
            "flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors",
            canDelete ? "hover:bg-zinc-200 hover:text-foreground" : "opacity-20"
          )}
        >
          <X className="size-3.5" />
        </button>
      </div>
    </div>
  );
});
