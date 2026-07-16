import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ScreenContainerProps {
  children: ReactNode;
  className?: string;
  withBottomNav?: boolean;
}

export function ScreenContainer({ children, className, withBottomNav }: ScreenContainerProps) {
  return (
    <div
      className={cn(
        "app-scroll no-scrollbar flex flex-col gap-6 px-5 pt-8",
        withBottomNav ? "pb-28" : "pb-10",
        className
      )}
    >
      {children}
    </div>
  );
}

export function ScreenHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 pt-2">
      {eyebrow ? (
        <span className="text-sm font-medium text-muted-foreground">{eyebrow}</span>
      ) : null}
      <h1 className="text-2xl font-bold leading-snug tracking-tight text-foreground whitespace-pre-line">
        {title}
      </h1>
      {description ? (
        <p className="text-[15px] leading-relaxed text-muted-foreground whitespace-pre-line">
          {description}
        </p>
      ) : null}
    </div>
  );
}
