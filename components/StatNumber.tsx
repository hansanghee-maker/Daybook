import { cn } from "@/lib/utils";

const SIZE_CLASS = {
  xs: "text-sm",
  sm: "text-base",
  md: "text-lg",
  lg: "text-2xl",
  xl: "text-[34px] leading-none",
} as const;

interface StatNumberProps {
  label: string;
  value: string | number;
  align?: "start" | "center";
  size?: keyof typeof SIZE_CLASS;
  muted?: boolean;
}

export function StatNumber({ label, value, align = "start", size = "md", muted = false }: StatNumberProps) {
  return (
    <div className={cn("flex flex-col gap-1", align === "center" && "items-center")}>
      <span
        className={cn(
          "font-bold tracking-tight tabular-nums",
          muted ? "text-zinc-400" : "text-foreground",
          SIZE_CLASS[size]
        )}
      >
        {value}
      </span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
