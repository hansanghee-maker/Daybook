"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BottomCTAProps {
  label: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  secondaryLabel?: ReactNode;
  onSecondaryClick?: () => void;
  className?: string;
}

export function BottomCTA({
  label,
  onClick,
  disabled,
  secondaryLabel,
  onSecondaryClick,
  className,
}: BottomCTAProps) {
  return (
    <div
      className={cn(
        "absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-background via-background/95 to-transparent px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6",
        className
      )}
    >
      {secondaryLabel ? (
        <button
          type="button"
          onClick={onSecondaryClick}
          className="mb-2 w-full text-center text-sm font-medium text-muted-foreground"
        >
          {secondaryLabel}
        </button>
      ) : null}
      <Button
        onClick={onClick}
        disabled={disabled}
        className="h-13 w-full rounded-2xl bg-zinc-900 text-base font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.12)] hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none"
        size="lg"
      >
        {label}
      </Button>
    </div>
  );
}
