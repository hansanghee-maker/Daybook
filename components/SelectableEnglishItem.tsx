"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/utils";
import { EXPANSION_TYPE_LABEL, type GeneratedItem } from "@/types/generated-item";

interface SelectableEnglishItemProps {
  item: GeneratedItem;
  onToggle?: (checked: boolean) => void;
  onCopy?: () => void;
  showCheckbox?: boolean;
}

export function SelectableEnglishItem({
  item,
  onToggle,
  onCopy,
  showCheckbox = true,
}: SelectableEnglishItemProps) {
  const [justCopied, setJustCopied] = useState(false);

  async function handleCopy() {
    const ok = await copyText(item.english);
    if (!ok) return;
    setJustCopied(true);
    onCopy?.();
    setTimeout(() => setJustCopied(false), 1500);
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-3.5 py-3 transition-colors",
        item.isSelected ? "border-black/15 bg-white" : "border-transparent bg-zinc-50/60"
      )}
    >
      {showCheckbox ? (
        <Checkbox
          checked={item.isSelected}
          onCheckedChange={(checked) => onToggle?.(checked === true)}
          className="mt-1"
        />
      ) : null}
      <div className="min-w-0 flex-1">
        {item.expansionType ? (
          <span className="mb-1 inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {EXPANSION_TYPE_LABEL[item.expansionType]}
          </span>
        ) : null}
        <p className="text-[15px] font-medium leading-snug text-foreground">{item.english}</p>
        <p className="text-sm leading-snug text-muted-foreground">{item.korean}</p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="문장 복사"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-zinc-100 hover:text-foreground"
      >
        {justCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  );
}
