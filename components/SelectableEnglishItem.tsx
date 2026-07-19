"use client";

import { useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { track } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/utils";
import { EXPANSION_TYPE_LABEL, type GeneratedItem } from "@/types/generated-item";

interface SelectableEnglishItemProps {
  item: GeneratedItem;
  onToggle?: (checked: boolean) => void;
  onCopy?: () => void;
  onDelete?: () => void;
  showCheckbox?: boolean;
  emphasis?: "primary" | "secondary";
}

export function SelectableEnglishItem({
  item,
  onToggle,
  onCopy,
  onDelete,
  showCheckbox = true,
  emphasis = "primary",
}: SelectableEnglishItemProps) {
  const [justCopied, setJustCopied] = useState(false);
  const isPrimary = emphasis === "primary";

  async function handleCopy() {
    const ok = await copyText(item.english);
    if (!ok) return;
    track("expression_copied", {
      type: item.itemType === "CORE_EXPRESSION" ? "word" : "sentence",
    });
    setJustCopied(true);
    onCopy?.();
    setTimeout(() => setJustCopied(false), 1500);
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 transition-colors",
        showCheckbox
          ? cn(
              "rounded-2xl border",
              isPrimary ? "px-4 py-4" : "px-4 py-3.5",
              item.isSelected
                ? "border-accent-blue/25 bg-accent-blue/5"
                : "border-transparent bg-transparent"
            )
          : "px-0 py-0"
      )}
    >
      {showCheckbox ? (
        <Checkbox
          checked={item.isSelected}
          onCheckedChange={(checked) => onToggle?.(checked === true)}
          className={cn(
            "data-checked:border-accent-blue data-checked:bg-accent-blue",
            isPrimary ? "mt-1.5" : "mt-0.5"
          )}
        />
      ) : null}
      <div className="min-w-0 flex-1">
        {item.expansionType ? (
          <span className="mb-1 inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {EXPANSION_TYPE_LABEL[item.expansionType]}
          </span>
        ) : null}
        <p
          className={cn(
            "leading-snug text-foreground",
            isPrimary
              ? "text-[22px] font-bold tracking-tight"
              : "text-[15px] font-semibold text-zinc-700"
          )}
        >
          {item.english}
        </p>
        <p className={cn("leading-snug text-muted-foreground", isPrimary ? "mt-0.5 text-sm" : "text-[13px]")}>
          {item.korean}
        </p>
      </div>
      <div className={cn("flex shrink-0 items-center gap-0.5", isPrimary ? "mt-0.5" : "mt-0")}>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="문장 복사"
          className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-foreground"
        >
          {justCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>
        {onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            aria-label="저장 항목 삭제"
            className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-red-500"
          >
            <Trash2 className="size-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
