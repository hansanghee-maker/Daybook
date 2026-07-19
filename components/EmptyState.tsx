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
    <div className="surface-card flex flex-col items-center gap-3 px-6 py-10 text-center">
      {Icon ? (
        <div className="flex size-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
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
