import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title: ReactNode;
  primaryAction: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
}

export function ErrorState({ title, primaryAction, secondaryAction }: ErrorStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-500">
        <AlertCircle className="size-6" />
      </div>
      <p className="text-[15px] font-medium leading-relaxed text-foreground whitespace-pre-line">
        {title}
      </p>
      <div className="flex w-full flex-col gap-2">
        <Button
          onClick={primaryAction.onClick}
          className="h-12 w-full rounded-2xl bg-zinc-900 text-white hover:bg-zinc-800"
        >
          {primaryAction.label}
        </Button>
        {secondaryAction ? (
          <Button
            onClick={secondaryAction.onClick}
            variant="ghost"
            className="h-12 w-full rounded-2xl text-muted-foreground"
          >
            {secondaryAction.label}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
