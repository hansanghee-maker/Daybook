import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-zinc-50/60 px-6 py-10 text-center">
      {Icon ? (
        <div className="flex size-11 items-center justify-center rounded-full bg-white text-muted-foreground shadow-sm">
          <Icon className="size-5" />
        </div>
      ) : null}
      <p className="text-[15px] font-medium text-foreground whitespace-pre-line">{title}</p>
      {description ? (
        <p className="text-sm text-muted-foreground whitespace-pre-line">{description}</p>
      ) : null}
      {action}
    </div>
  );
}
