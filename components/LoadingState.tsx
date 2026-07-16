import type { ReactNode } from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  title: ReactNode;
  steps: string[];
  activeIndex: number;
}

export function LoadingState({ title, steps, activeIndex }: LoadingStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
      <Loader2 className="size-8 animate-spin text-muted-foreground" />
      <p className="text-lg font-semibold leading-relaxed text-foreground whitespace-pre-line">
        {title}
      </p>
      <ul className="flex w-full flex-col gap-3 text-left">
        {steps.map((step, index) => {
          const done = index < activeIndex;
          const active = index === activeIndex;
          return (
            <li
              key={step}
              className={cn(
                "flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition-colors",
                done && "border-transparent bg-zinc-50 text-muted-foreground",
                active && "border-black/10 bg-white text-foreground shadow-sm",
                !done && !active && "border-transparent text-muted-foreground/50"
              )}
            >
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                  done && "border-transparent bg-black text-white",
                  active && "border-black text-black",
                  !done && !active && "border-border"
                )}
              >
                {done ? <Check className="size-3" /> : active ? "" : ""}
              </span>
              {step}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
