import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-[17px] font-bold tracking-tight text-foreground", className)}>
      {children}
    </p>
  );
}

/** 섹션 타이틀 + 우측 액션(전체보기 등) 한 줄 배치 */
export function SectionHeader({
  title,
  action,
  className,
}: {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <SectionLabel>{title}</SectionLabel>
      {action}
    </div>
  );
}
